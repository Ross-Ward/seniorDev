"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");
const app = express();
app.use(cors());
const server = http.createServer(app);
const io = new socketIo.Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
    },
});
// ============== PLAYER COLORS ==============
const PLAYER_COLORS = [
    '#10B981', // Emerald
    '#3B82F6', // Blue
    '#F59E0B', // Amber
    '#EF4444', // Red
    '#8B5CF6', // Violet
    '#EC4899', // Pink
    '#14B8A6', // Teal
    '#F97316', // Orange
    '#6366F1', // Indigo
    '#84CC16', // Lime
];
const DEFAULT_SETTINGS = {
    timerDuration: 600,
    impostorCount: 1,
    taskCount: 8,
    difficulty: 'medium',
    emergencyCooldown: 60,
    sabotageCooldown: 30,
    sabotageLimit: 3,
    categories: ['algorithms', 'debugging'],
    enableHints: true,
    meetingDuration: 90,
};
const lobbies = new Map();
// ============== MEETING HELPER FUNCTIONS ==============
function startMeeting(lobbyKey, callerId, reason) {
    const gameState = lobbies.get(lobbyKey);
    if (!gameState)
        return;
    const caller = gameState.players.find(p => p.id === callerId);
    const callerName = caller?.name || 'System';
    gameState.status = 'meeting';
    gameState.currentMeeting = {
        callerId,
        callerName,
        reason,
        votes: new Map(),
        phase: 'discussion',
        timeRemaining: gameState.settings.meetingDuration,
        result: null,
    };
    io.to(lobbyKey).emit('meeting-started', {
        callerId,
        callerName,
        reason,
    });
    io.to(lobbyKey).emit('state-update', gameState);
    // Discussion phase timer (first 60% of meeting time)
    const discussionTime = Math.floor(gameState.settings.meetingDuration * 0.6);
    const meetingTimer = setInterval(() => {
        if (!gameState.currentMeeting || gameState.status !== 'meeting') {
            clearInterval(meetingTimer);
            return;
        }
        gameState.currentMeeting.timeRemaining--;
        io.to(lobbyKey).emit('meeting-timer', gameState.currentMeeting.timeRemaining);
        // Switch to voting phase
        if (gameState.currentMeeting.timeRemaining === gameState.settings.meetingDuration - discussionTime) {
            gameState.currentMeeting.phase = 'voting';
            io.to(lobbyKey).emit('voting-started', {});
            io.to(lobbyKey).emit('state-update', gameState);
        }
        // Meeting time expired
        if (gameState.currentMeeting.timeRemaining <= 0) {
            clearInterval(meetingTimer);
            gameState.meetingTimer = null;
            finishVoting(lobbyKey);
        }
    }, 1000);
    gameState.meetingTimer = meetingTimer;
}
function finishVoting(lobbyKey) {
    const gameState = lobbies.get(lobbyKey);
    if (!gameState || !gameState.currentMeeting)
        return;
    // Count votes
    const voteCounts = new Map();
    let skipVotes = 0;
    let pushVotes = 0;
    gameState.currentMeeting.votes.forEach((votedId) => {
        if (votedId === null) {
            skipVotes++;
        }
        else if (votedId === 'push_to_prod') {
            pushVotes++;
        }
        else {
            voteCounts.set(votedId, (voteCounts.get(votedId) || 0) + 1);
        }
    });
    // Find highest count among Skip, Push, and individual players
    let maxVotes = Math.max(skipVotes, pushVotes);
    let ejectedId = null;
    let action = skipVotes >= pushVotes ? 'skip' : 'push';
    if (skipVotes === pushVotes)
        action = 'skip'; // Tie between skip and push defaults to skip
    voteCounts.forEach((count, playerId) => {
        if (count > maxVotes) {
            maxVotes = count;
            ejectedId = playerId;
            action = 'eject';
        }
        else if (count === maxVotes) {
            ejectedId = null; // Tie
            action = 'skip';
        }
    });
    // Execute action
    let wasImpostor = false;
    let pushResult = null;
    if (action === 'eject' && ejectedId) {
        const ejectedPlayer = gameState.players.find(p => p.id === ejectedId);
        if (ejectedPlayer) {
            wasImpostor = ejectedPlayer.role === 'impostor';
            ejectedPlayer.isAlive = false;
        }
    }
    else if (action === 'push') {
        // Calculate success of current tasks
        const pushedTasks = gameState.tasks.filter(t => t.status === 'completed');
        const sabotagedCount = gameState.activeSabotages.length;
        // Every active sabotage reduces the value of pushed tasks or adds "errors"
        const correctPushed = Math.max(0, pushedTasks.length - (sabotagedCount * 2));
        gameState.totalPushedTasks += correctPushed;
        pushResult = {
            totalAttempted: pushedTasks.length,
            correct: correctPushed,
            errors: sabotagedCount > 0
        };
        // Request new tasks from host
        io.to(gameState.hostId).emit('request-new-tasks');
    }
    gameState.currentMeeting.phase = 'results';
    gameState.currentMeeting.result = { ejectedId, wasImpostor, action, pushResult };
    io.to(lobbyKey).emit('meeting-result', {
        ejectedId,
        ejectedName: ejectedId ? gameState.players.find(p => p.id === ejectedId)?.name : null,
        wasImpostor,
        action,
        pushResult,
        votes: Object.fromEntries(gameState.currentMeeting.votes),
        skipVotes,
        pushVotes
    });
    // Check win conditions
    const aliveImpostors = gameState.players.filter(p => p.isAlive && p.role === 'impostor').length;
    const aliveEngineers = gameState.players.filter(p => p.isAlive && p.role !== 'impostor').length;
    if (aliveImpostors === 0) {
        gameState.status = 'ended';
        gameState.winner = 'engineers';
        io.to(lobbyKey).emit('game-over', { winner: 'engineers', reason: 'All impostors eliminated!' });
    }
    else if (gameState.totalPushedTasks >= gameState.targetTasks) {
        gameState.status = 'ended';
        gameState.winner = 'engineers';
        io.to(lobbyKey).emit('game-over', { winner: 'engineers', reason: 'Production targets reached!' });
    }
    else if (aliveImpostors >= aliveEngineers) {
        gameState.status = 'ended';
        gameState.winner = 'impostor';
        io.to(lobbyKey).emit('game-over', { winner: 'impostor', reason: 'Impostors outnumber engineers!' });
    }
    else {
        // Continue game after delay
        setTimeout(() => {
            gameState.status = 'playing';
            gameState.currentMeeting = null;
            gameState.lastMeetingEnd = Date.now();
            io.to(lobbyKey).emit('state-update', gameState);
        }, 5000);
    }
    io.to(lobbyKey).emit('state-update', gameState);
}
io.on('connection', (socket) => {
    console.log('User connected:', socket.id);
    socket.on('join-lobby', (name, lobbyKey) => {
        if (!lobbyKey)
            return;
        socket.join(lobbyKey);
        if (!lobbies.has(lobbyKey)) {
            lobbies.set(lobbyKey, {
                players: [],
                status: 'lobby',
                settings: { ...DEFAULT_SETTINGS },
                sprintProgress: 0,
                timer: 0,
                winner: null,
                activeSabotages: [],
                sabotageState: {
                    remainingUses: DEFAULT_SETTINGS.sabotageLimit,
                    cooldownEnd: null,
                    history: [],
                },
                currentMeeting: null,
                hostId: socket.id,
                tasksCompleted: 0,
                editTimeline: [],
                categoryVotes: {},
                tasks: [],
                gameTimer: null,
                meetingTimer: null,
                totalPushedTasks: 0,
                targetTasks: 5,
                selectedCategories: [],
                lobbyKey: lobbyKey, // Store key in state for client recovery
            });
        }
        const gameState = lobbies.get(lobbyKey);
        // Assign a unique color to the player
        const usedColors = gameState.players.map(p => p.color);
        const availableColor = PLAYER_COLORS.find(c => !usedColors.includes(c)) ?? PLAYER_COLORS[gameState.players.length % PLAYER_COLORS.length] ?? '#10B981';
        const player = {
            id: socket.id,
            name,
            role: null,
            isAlive: true,
            color: availableColor,
            currentFile: null,
            currentLine: null,
            lastActivity: Date.now(),
            editHistory: [],
            emergenciesUsed: 0,
        };
        gameState.players.push(player);
        io.to(lobbyKey).emit('state-update', gameState);
    });
    socket.on('start-game', (lobbyKey) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState || gameState.players.length < 1)
            return;
        if (socket.id !== gameState.hostId)
            return; // Only host can start
        // Assign roles based on settings
        const impostorCount = Math.min(gameState.settings.impostorCount, Math.floor(gameState.players.length / 3) || 1);
        const shuffledIndices = [...Array(gameState.players.length).keys()].sort(() => Math.random() - 0.5);
        // Special roles for crew: assign based on player count
        const crewCount = gameState.players.length - impostorCount;
        const specialRoles = [];
        // Assign special roles if enough crew members
        if (crewCount >= 3)
            specialRoles.push('sprint_leader');
        if (crewCount >= 4)
            specialRoles.push('debugger');
        if (crewCount >= 5)
            specialRoles.push('reviewer');
        let specialRoleIndex = 0;
        gameState.players.forEach((p, i) => {
            if (shuffledIndices.indexOf(i) < impostorCount) {
                p.role = 'impostor';
            }
            else if (specialRoleIndex < specialRoles.length) {
                p.role = specialRoles[specialRoleIndex];
                specialRoleIndex++;
            }
            else {
                p.role = 'engineer';
            }
            // Reset player state
            p.editHistory = [];
            p.emergenciesUsed = 0;
            p.currentFile = null;
            p.currentLine = null;
        });

        // Set target tasks based on difficulty
        const difficulty = gameState.settings.difficulty;
        gameState.targetTasks = difficulty === 'hard' ? 10 : difficulty === 'medium' ? 8 : 5;
        gameState.totalPushedTasks = 0;
        gameState.sprintProgress = 0;
        gameState.timer = gameState.settings.timerDuration;

        gameState.status = 'category_select';
        gameState.categoryVotes = {};
        io.to(lobbyKey).emit('state-update', gameState);
    });

    socket.on('vote-category', (lobbyKey, categoryId) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState || gameState.status !== 'category_select') return;

        if (!gameState.categoryVotes[categoryId]) {
            gameState.categoryVotes[categoryId] = [];
        }

        // Remove player's previous vote if any
        Object.keys(gameState.categoryVotes).forEach(cat => {
            gameState.categoryVotes[cat] = gameState.categoryVotes[cat].filter(id => id !== socket.id);
        });

        gameState.categoryVotes[categoryId].push(socket.id);
        io.to(lobbyKey).emit('state-update', gameState);
    });

    socket.on('confirm-categories', (lobbyKey, clientTasks) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState || gameState.status !== 'category_select') return;
        if (socket.id !== gameState.hostId) return;

        if (!finalTasks || finalTasks.length === 0) {
            console.log("No tasks provided, keeping existing/default");
        }

        gameState.tasks = finalTasks;
        gameState.selectedCategories = []; // Tracked on client for regeneration
        gameState.status = 'playing';
        gameState.timer = gameState.settings.timerDuration;
        gameState.sprintProgress = 0;
        gameState.totalPushedTasks = 0;

        // Target based on difficulty
        if (gameState.settings.difficulty === 'easy') gameState.targetTasks = 5;
        else if (gameState.settings.difficulty === 'hard') gameState.targetTasks = 10;
        else gameState.targetTasks = 8; // Medium

        gameState.activeSabotages = [];
        gameState.sabotageState = {
            remainingUses: gameState.settings.sabotageLimit,
            cooldownEnd: null,
            history: [],
        };
        gameState.tasksCompleted = 0;
        gameState.editTimeline = [];
        gameState.currentMeeting = null;
        io.to(lobbyKey).emit('state-update', gameState);

        // Start game timer
        if (gameState.gameTimer) clearInterval(gameState.gameTimer);
        const timerInterval = setInterval(() => {
            if (gameState.status === 'ended' || gameState.status === 'lobby') {
                clearInterval(timerInterval);
                gameState.gameTimer = null;
                return;
            }
            if (gameState.status === 'playing') {
                if (gameState.timer > 0) {
                    gameState.timer--;
                    io.to(lobbyKey).emit('timer-update', gameState.timer);
                }
                else {
                    // Timer expired - trigger automatic meeting
                    clearInterval(timerInterval);
                    gameState.gameTimer = null;
                    startMeeting(lobbyKey, 'SYSTEM', 'Sprint Time Expired!');
                }
            }
        }, 1000);
        gameState.gameTimer = timerInterval;
    });
    // ============== SETTINGS EVENTS ==============
    socket.on('update-settings', (lobbyKey, settings) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState || gameState.status !== 'lobby')
            return;
        if (socket.id !== gameState.hostId)
            return;
        gameState.settings = { ...gameState.settings, ...settings };
        io.to(lobbyKey).emit('state-update', gameState);
    });
    // ============== EMERGENCY MEETING EVENTS ==============
    socket.on('call-emergency', (lobbyKey) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState || gameState.status !== 'playing')
            return;
        const player = gameState.players.find(p => p.id === socket.id);
        if (!player || !player.isAlive)
            return;
        // Check cooldown
        const lastMeetingEnd = gameState.lastMeetingEnd || 0;
        const now = Date.now();
        if (now - lastMeetingEnd < gameState.settings.emergencyCooldown * 1000) {
            socket.emit('emergency-error', 'Emergency meeting is on cooldown');
            return;
        }
        startMeeting(lobbyKey, player.id, 'Emergency Meeting Called!');
    });
    socket.on('submit-vote', (lobbyKey, votedPlayerId) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState || gameState.status !== 'meeting' || !gameState.currentMeeting)
            return;
        const player = gameState.players.find(p => p.id === socket.id);
        if (!player || !player.isAlive)
            return;
        if (gameState.currentMeeting.phase !== 'voting') {
            socket.emit('vote-error', 'Voting phase has not started');
            return;
        }
        gameState.currentMeeting.votes.set(socket.id, votedPlayerId);
        io.to(lobbyKey).emit('vote-cast', { voterId: socket.id, hasVoted: true });
        // Check if all alive players have voted
        const alivePlayers = gameState.players.filter(p => p.isAlive);
        const votesCast = alivePlayers.filter(p => gameState.currentMeeting.votes.has(p.id)).length;
        if (votesCast >= alivePlayers.length) {
            finishVoting(lobbyKey);
        }
    });
    // ============== PLAYER ACTIVITY EVENTS ==============
    socket.on('cursor-update', (lobbyKey, fileId, line) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState)
            return;
        const player = gameState.players.find(p => p.id === socket.id);
        if (!player)
            return;
        player.currentFile = fileId;
        player.currentLine = line;
        player.lastActivity = Date.now();
        io.to(lobbyKey).emit('player-activity', gameState.players.map(p => ({
            id: p.id,
            name: p.name,
            color: p.color,
            currentFile: p.currentFile,
            currentLine: p.currentLine,
            lastActivity: p.lastActivity,
        })));
    });
    socket.on('code-edit', (lobbyKey, fileId, line, oldContent, newContent) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState)
            return;
        const player = gameState.players.find(p => p.id === socket.id);
        if (!player)
            return;
        const editAction = {
            timestamp: Date.now(),
            fileId,
            line,
            oldContent,
            newContent,
            playerId: socket.id,
        };
        player.editHistory.push(editAction);
        gameState.editTimeline.push(editAction);
        player.lastActivity = Date.now();
        io.to(lobbyKey).emit('edit-recorded', {
            playerId: socket.id,
            playerColor: player.color,
            fileId,
            line,
        });
    });
    socket.on('send-message', (lobbyKey, content) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState)
            return;
        const player = gameState.players.find(p => p.id === socket.id);
        if (!player)
            return;
        const message = {
            id: Date.now().toString(),
            playerId: player.id,
            playerName: player.name,
            playerColor: player.color,
            content,
            timestamp: new Date(),
        };
        io.to(lobbyKey).emit('new-message', message);
    });
    socket.on('submit-task', (lobbyKey, taskId, success) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState)
            return;

        const player = gameState.players.find(p => p.id === socket.id);
        if (player?.role === 'impostor') return; // Impostors can't contribute to progress

        if (success) {
            // Mark task as completed in global state
            const task = gameState.tasks.find(t => t.id === taskId);
            if (task) {
                task.status = 'completed';
                task.completedBy = player?.name || 'Ghost';
            }

            gameState.sprintProgress = Math.min(100, (gameState.tasks.filter(t => t.status === 'completed').length / gameState.tasks.length) * 100);
            io.to(lobbyKey).emit('state-update', gameState);
        }
    });
    socket.on('trigger-sabotage', (lobbyKey, type) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState)
            return;
        const player = gameState.players.find(p => p.id === socket.id);
        if (player?.role !== 'impostor')
            return;
        // Check sabotage cooldown and remaining uses
        const now = Date.now();
        if (gameState.sabotageState.cooldownEnd && now < gameState.sabotageState.cooldownEnd) {
            socket.emit('sabotage-error', 'Sabotage is on cooldown');
            return;
        }
        if (gameState.sabotageState.remainingUses <= 0) {
            socket.emit('sabotage-error', 'No sabotages remaining');
            return;
        }
        // Check if sabotage type is already active
        if (gameState.activeSabotages.some(s => s.type === type)) {
            socket.emit('sabotage-error', 'Sabotage already active');
            return;
        }
        const sabotage = {
            type,
            startTime: now,
            duration: 30000,
            subtle: ['logic_bug', 'off_by_one', 'null_reference', 'flaky_test'].includes(type),
        };
        gameState.activeSabotages.push(sabotage);
        gameState.sabotageState.remainingUses--;
        gameState.sabotageState.cooldownEnd = now + (gameState.settings.sabotageCooldown * 1000);
        gameState.sabotageState.history.push({ type, timestamp: now, playerId: socket.id });
        io.to(lobbyKey).emit('sabotage-triggered', { type, subtle: sabotage.subtle });
        io.to(lobbyKey).emit('state-update', gameState);
        // Auto-remove after duration
        setTimeout(() => {
            gameState.activeSabotages = gameState.activeSabotages.filter(s => s.type !== type);
            io.to(lobbyKey).emit('state-update', gameState);
        }, sabotage.duration);
    });

    socket.on('return-to-lobby', (lobbyKey) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState) return;
        // In some cases we might want all players to be able to request this, 
        // but typically host makes the call. Let's stick with host.
        if (socket.id !== gameState.hostId) return;

        // Clear all timers
        if (gameState.gameTimer) {
            clearInterval(gameState.gameTimer);
            gameState.gameTimer = null;
        }
        if (gameState.meetingTimer) {
            clearInterval(gameState.meetingTimer);
            gameState.meetingTimer = null;
        }

        gameState.status = 'lobby';
        gameState.winner = null;
        gameState.sprintProgress = 0;
        gameState.totalPushedTasks = 0;
        gameState.tasks = [];
        gameState.categoryVotes = {};
        gameState.activeSabotages = [];
        gameState.currentMeeting = null;
        gameState.timer = 0;

        // Reset player status
        gameState.players.forEach(p => {
            p.role = null;
            p.isAlive = true;
            p.currentFile = null;
            p.currentLine = null;
            p.editHistory = [];
            p.emergenciesUsed = 0;
        });

        io.to(lobbyKey).emit('state-update', gameState);
    });
    socket.on('disconnecting', () => {
        socket.rooms.forEach(lobbyKey => {
            const gameState = lobbies.get(lobbyKey);
            if (gameState) {
                gameState.players = gameState.players.filter(p => p.id !== socket.id);
                if (gameState.players.length === 0) {
                    lobbies.delete(lobbyKey);
                }
                else {
                    io.to(lobbyKey).emit('state-update', gameState);
                }
            }
        });
    });
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
//# sourceMappingURL=index.js.map