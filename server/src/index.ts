import express = require('express');
import http = require('http');
import socketIo = require('socket.io');
import cors = require('cors');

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

// ============== INTERFACES ==============
interface GameSettings {
    timerDuration: number;          // 300-900 seconds (5-15 min)
    impostorCount: number;          // 1-3
    taskCount: number;              // 5-15
    difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
    emergencyCooldown: number;      // seconds between emergency meetings
    sabotageCooldown: number;       // seconds between sabotages
    sabotageLimit: number;          // max sabotages per game
    categories: string[];           // selected task categories
    enableHints: boolean;           // educational mode
    meetingDuration: number;        // seconds for discussion + voting
    realisticMode: boolean;         // hide player activity, complex tasks
    totalSprints: number;           // number of rounds until game ends
    emergencyMeetingLimit: number;  // meetings per player per game
}

interface EditAction {
    timestamp: number;
    fileId: string;
    line: number;
    oldContent: string;
    newContent: string;
    playerId: string;
}

interface Player {
    id: string;
    name: string;
    role: 'engineer' | 'impostor' | 'sprint_leader' | 'debugger' | 'reviewer' | null;
    isAlive: boolean;
    color: string;
    currentFile: string | null;
    currentLine: number | null;
    currentColumn: number | null;
    lastActivity: number;
    editHistory: EditAction[];
    emergenciesUsed: number;
}

interface Message {
    id: string;
    playerId: string;
    playerName: string;
    playerColor: string;
    content: string;
    timestamp: Date;
}

interface Meeting {
    callerId: string;
    callerName: string;
    reason: string;
    votes: Map<string, string | null>;  // voterId -> votedPlayerId (null = skip, 'push_to_prod' = push)
    phase: 'discussion' | 'voting' | 'results';
    timeRemaining: number;
    result: {
        ejectedId: string | null;
        wasImpostor: boolean;
        action?: 'eject' | 'skip' | 'push';
        pushResult?: {
            totalAttempted: number;
            correct: number;
            errors: boolean;
        } | undefined;
    } | null;
}

interface SabotageState {
    remainingUses: number;
    cooldownEnd: number | null;
    history: { type: string; timestamp: number; playerId: string }[];
}

interface ActiveSabotage {
    type: string;
    startTime: number;
    duration: number;
    subtle: boolean;
}

interface GameState {
    players: Player[];
    status: 'lobby' | 'category_select' | 'playing' | 'meeting' | 'ended';
    settings: GameSettings;
    sprintProgress: number;
    currentSprint: number;
    timer: number;
    winner: 'engineers' | 'impostor' | null;
    activeSabotages: ActiveSabotage[];
    sabotageState: SabotageState;
    currentMeeting: Meeting | null;
    hostId: string | null;
    tasksCompleted: number;
    editTimeline: EditAction[];
    categoryVotes?: Record<string, string[]>; // categoryId -> list of playerIds
    tasks?: any[]; // The generated list of tasks for the game
    totalPushedTasks?: number;
    targetTasks?: number;
    lobbyKey?: string;
    categorySelectionTimer?: number | undefined;
    sprintTasksCompleted?: number;
}

const DEFAULT_SETTINGS: GameSettings = {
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
    realisticMode: false,
    totalSprints: 2,
    emergencyMeetingLimit: 1,
};

const lobbies = new Map<string, GameState>();

// ============== MEETING HELPER FUNCTIONS ==============
function startMeeting(lobbyKey: string, callerId: string, reason: string) {
    const gameState = lobbies.get(lobbyKey);
    if (!gameState) return;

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
        // Stop once votes have been counted, or the results phase would count them again when the timer reaches 0.
        if (!gameState.currentMeeting || gameState.status !== 'meeting' || gameState.currentMeeting.phase === 'results') {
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
            finishVoting(lobbyKey);
        }
    }, 1000);
}

function finishVoting(lobbyKey: string) {
    const gameState = lobbies.get(lobbyKey);
    if (!gameState || !gameState.currentMeeting || gameState.currentMeeting.phase === 'results') return;

    // Count votes
    const voteCounts = new Map<string, number>();
    let skipVotes = 0;
    let pushVotes = 0;

    gameState.currentMeeting.votes.forEach((votedId) => {
        if (votedId === null) {
            skipVotes++;
        } else if (votedId === 'push_to_prod') {
            pushVotes++;
        } else {
            voteCounts.set(votedId, (voteCounts.get(votedId) || 0) + 1);
        }
    });

    // Find highest count among Skip, Push, and individual players
    let maxVotes = Math.max(skipVotes, pushVotes);
    let ejectedId: string | null = null;
    let action: 'eject' | 'skip' | 'push' = skipVotes >= pushVotes ? 'skip' : 'push';

    if (skipVotes === pushVotes) action = 'skip';

    voteCounts.forEach((count, playerId) => {
        if (count > maxVotes) {
            maxVotes = count;
            ejectedId = playerId;
            action = 'eject';
        } else if (count === maxVotes) {
            ejectedId = null; // Tie
            action = 'skip';
        }
    });

    // Execute action
    let wasImpostor = false;
    let pushResult = null;

    if ((action as string) === 'eject' && ejectedId) {
        const ejectedPlayer = gameState.players.find(p => p.id === ejectedId);
        if (ejectedPlayer) {
            wasImpostor = ejectedPlayer.role === 'impostor';
            ejectedPlayer.isAlive = false;
        }
    } else if (action === 'push') {
        const pushedTasks = (gameState.tasks || []).filter(t => t.status === 'completed');
        const sabotagedCount = gameState.activeSabotages.length;
        const correctPushed = Math.max(0, pushedTasks.length - (sabotagedCount * 2));

        gameState.totalPushedTasks = (gameState.totalPushedTasks || 0) + correctPushed;
        pushResult = {
            totalAttempted: pushedTasks.length,
            correct: correctPushed,
            errors: sabotagedCount > 0
        };

        // Reset tasks for the next batch if there's no host generation happening
        // Actually, we request host to generate new ones
        io.to(gameState.hostId!).emit('request-new-tasks');
    }

    gameState.currentMeeting.phase = 'results';
    gameState.currentMeeting.result = { ejectedId, wasImpostor, action, pushResult: pushResult ?? undefined };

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
    const taskTargetReached = (gameState.totalPushedTasks || 0) >= (gameState.targetTasks || 5);

    if (aliveImpostors === 0) {
        gameState.status = 'ended';
        gameState.winner = 'engineers';
        io.to(lobbyKey).emit('game-over', { winner: 'engineers', reason: 'All impostors eliminated!' });
    } else if (taskTargetReached) {
        gameState.status = 'ended';
        gameState.winner = 'engineers';
        io.to(lobbyKey).emit('game-over', { winner: 'engineers', reason: 'Production targets met! Feature Shipped!' });
    } else if (aliveImpostors >= aliveEngineers) {
        gameState.status = 'ended';
        gameState.winner = 'impostor';
        io.to(lobbyKey).emit('game-over', { winner: 'impostor', reason: 'Impostors outnumber engineers!' });
    } else {
        setTimeout(() => {
            gameState.status = 'playing';
            gameState.currentMeeting = null;
            (gameState as any).lastMeetingEnd = Date.now();
            io.to(lobbyKey).emit('state-update', gameState);
        }, 5000);
    }

    io.to(lobbyKey).emit('state-update', gameState);
}

io.on('connection', (socket: socketIo.Socket) => {
    console.log('User connected:', socket.id);

    socket.on('join-lobby', (name: string, lobbyKey: string) => {
        if (!lobbyKey) return;

        socket.join(lobbyKey);

        if (!lobbies.has(lobbyKey)) {
            lobbies.set(lobbyKey, {
                players: [],
                status: 'lobby',
                settings: { ...DEFAULT_SETTINGS },
                sprintProgress: 0,
                currentSprint: 1,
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
                totalPushedTasks: 0,
                targetTasks: 5,
                lobbyKey: lobbyKey,
            });
        }

        const gameState = lobbies.get(lobbyKey)!;

        // Assign a unique color to the player
        const usedColors = gameState.players.map(p => p.color);
        const availableColor = PLAYER_COLORS.find(c => !usedColors.includes(c)) ?? PLAYER_COLORS[gameState.players.length % PLAYER_COLORS.length] ?? '#10B981';

        const player: Player = {
            id: socket.id,
            name,
            role: null,
            isAlive: true,
            color: availableColor,
            currentFile: null,
            currentLine: null,
            currentColumn: null,
            lastActivity: Date.now(),
            editHistory: [],
            emergenciesUsed: 0,
        };
        gameState.players.push(player);
        io.to(lobbyKey).emit('state-update', gameState);
    });

    socket.on('start-game', (lobbyKey: string) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState || gameState.players.length < 1) return;
        if (socket.id !== gameState.hostId) return; // Only host can start

        gameState.status = 'category_select';
        gameState.categoryVotes = {};
        gameState.categorySelectionTimer = 30; // 30 seconds to vote

        io.to(lobbyKey).emit('state-update', gameState);

        const selectTimer = setInterval(() => {
            const currentGameState = lobbies.get(lobbyKey);
            if (!currentGameState || currentGameState.status !== 'category_select') {
                clearInterval(selectTimer);
                return;
            }

            if (currentGameState.categorySelectionTimer && currentGameState.categorySelectionTimer > 0) {
                currentGameState.categorySelectionTimer--;
                io.to(lobbyKey).emit('state-update', currentGameState);
            } else {
                clearInterval(selectTimer);
                // Trigger auto-start if host hasn't already
                io.to(currentGameState.hostId!).emit('request-confirm-categories');
            }
        }, 1000);
    });

    socket.on('vote-category', (lobbyKey: string, categoryId: string) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState || gameState.status !== 'category_select') return;

        if (!gameState.categoryVotes) gameState.categoryVotes = {};

        // Toggle vote
        const playersVoted = gameState.categoryVotes[categoryId] || [];
        if (playersVoted.includes(socket.id)) {
            gameState.categoryVotes[categoryId] = playersVoted.filter(id => id !== socket.id);
        } else {
            gameState.categoryVotes[categoryId] = [...playersVoted, socket.id];
        }

        io.to(lobbyKey).emit('state-update', gameState);
    });

    socket.on('confirm-categories', (lobbyKey: string, tasks: any[]) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState || gameState.status !== 'category_select') return;
        if (socket.id !== gameState.hostId) return;

        // Use categories that got at least one vote, or default to settings if none
        const votedCategories = Object.entries(gameState.categoryVotes || {})
            .filter(([_, players]) => players.length > 0)
            .map(([catId, _]) => catId);

        if (votedCategories.length > 0) {
            gameState.settings.categories = votedCategories;
        }

        gameState.tasks = tasks;

        // Set target tasks based on difficulty
        const difficulty = gameState.settings.difficulty;
        gameState.targetTasks = difficulty === 'hard' ? 10 : difficulty === 'medium' ? 8 : 5;
        gameState.totalPushedTasks = 0;

        // Assign roles based on settings
        const impostorCount = Math.min(gameState.settings.impostorCount, Math.floor(gameState.players.length / 3) || 1);
        const shuffledIndices = [...Array(gameState.players.length).keys()].sort(() => Math.random() - 0.5);

        // Special roles for crew: assign based on player count
        const crewCount = gameState.players.length - impostorCount;
        const specialRoles: Array<'sprint_leader' | 'debugger' | 'reviewer'> = [];

        // Assign special roles if enough crew members
        if (crewCount >= 3) specialRoles.push('sprint_leader');
        if (crewCount >= 4) specialRoles.push('debugger');
        if (crewCount >= 5) specialRoles.push('reviewer');

        let specialRoleIndex = 0;
        gameState.players.forEach((p, i) => {
            if (shuffledIndices.indexOf(i) < impostorCount) {
                p.role = 'impostor';
            } else if (specialRoleIndex < specialRoles.length) {
                p.role = specialRoles[specialRoleIndex]!;
                specialRoleIndex++;
            } else {
                p.role = 'engineer';
            }
            // Reset player state
            p.editHistory = [];
            p.emergenciesUsed = 0;
            p.currentFile = null;
            p.currentLine = null;
        });

        gameState.status = 'playing';
        gameState.currentSprint = 1;
        gameState.timer = gameState.settings.timerDuration;
        gameState.sprintProgress = 0;
        gameState.sprintTasksCompleted = 0;
        gameState.activeSabotages = [];
        gameState.sabotageState = {
            remainingUses: gameState.settings.sabotageLimit,
            cooldownEnd: null,
            history: [],
        };
        gameState.tasksCompleted = 0;
        gameState.editTimeline = [];
        gameState.currentMeeting = null;
        gameState.categorySelectionTimer = undefined;

        io.to(lobbyKey).emit('state-update', gameState);

        // Start game timer
        const timerInterval = setInterval(() => {
            if (gameState.status === 'ended') {
                clearInterval(timerInterval);
                return;
            }

            if (gameState.status === 'playing') {
                if (gameState.timer > 0) {
                    gameState.timer--;
                    io.to(lobbyKey).emit('timer-update', gameState.timer);
                } else {
                    // Timer expired - trigger automatic meeting
                    clearInterval(timerInterval);
                    startMeeting(lobbyKey, 'SYSTEM', 'Sprint Time Expired!');
                }
            }
        }, 1000);
    });

    // ============== SETTINGS EVENTS ==============
    socket.on('update-settings', (lobbyKey: string, settings: Partial<GameSettings>) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState || gameState.status !== 'lobby') return;
        if (socket.id !== gameState.hostId) return;

        gameState.settings = { ...gameState.settings, ...settings };
        io.to(lobbyKey).emit('state-update', gameState);
    });

    // ============== EMERGENCY MEETING EVENTS ==============
    socket.on('call-emergency', (lobbyKey: string) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState || gameState.status !== 'playing') return;

        const player = gameState.players.find(p => p.id === socket.id);
        if (!player || !player.isAlive) return;

        // Check per-player limit
        if (player.emergenciesUsed >= gameState.settings.emergencyMeetingLimit) {
            socket.emit('emergency-error', `You have no emergency meetings left (Limit: ${gameState.settings.emergencyMeetingLimit})`);
            return;
        }

        // Check cooldown
        const lastMeetingEnd = (gameState as any).lastMeetingEnd || 0;
        const now = Date.now();
        if (now - lastMeetingEnd < gameState.settings.emergencyCooldown * 1000) {
            socket.emit('emergency-error', 'Emergency meeting is on cooldown');
            return;
        }

        player.emergenciesUsed++;
        startMeeting(lobbyKey, player.id, 'Emergency Meeting Called!');
    });

    socket.on('submit-vote', (lobbyKey: string, votedPlayerId: string | null) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState || gameState.status !== 'meeting' || !gameState.currentMeeting) return;

        const player = gameState.players.find(p => p.id === socket.id);
        if (!player || !player.isAlive) return;

        if (gameState.currentMeeting.phase !== 'voting') {
            socket.emit('vote-error', 'Voting phase has not started');
            return;
        }

        gameState.currentMeeting.votes.set(socket.id, votedPlayerId);
        io.to(lobbyKey).emit('vote-cast', { voterId: socket.id, hasVoted: true });

        // Check if all alive players have voted
        const alivePlayers = gameState.players.filter(p => p.isAlive);
        const votesCast = alivePlayers.filter(p => gameState.currentMeeting!.votes.has(p.id)).length;

        if (votesCast >= alivePlayers.length) {
            finishVoting(lobbyKey);
        }
    });

    // ============== PLAYER ACTIVITY EVENTS ==============
    socket.on('cursor-update', (lobbyKey: string, fileId: string, line: number, column: number) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState) return;

        const player = gameState.players.find(p => p.id === socket.id);
        if (!player) return;

        player.currentFile = fileId;
        player.currentLine = line;
        player.currentColumn = column;
        player.lastActivity = Date.now();

        if (gameState.settings.realisticMode) {
            // In realistic mode, don't show exactly where players are
            io.to(lobbyKey).emit('player-activity', gameState.players.map(p => ({
                id: p.id,
                name: p.name,
                color: p.color,
                currentFile: p.id === socket.id ? p.currentFile : null,
                currentLine: p.id === socket.id ? p.currentLine : null,
                currentColumn: p.id === socket.id ? p.currentColumn : null,
                lastActivity: p.lastActivity,
            })));
        } else {
            io.to(lobbyKey).emit('player-activity', gameState.players.map(p => ({
                id: p.id,
                name: p.name,
                color: p.color,
                currentFile: p.currentFile,
                currentLine: p.currentLine,
                currentColumn: p.currentColumn,
                lastActivity: p.lastActivity,
            })));
        }
    });

    socket.on('code-edit', (lobbyKey: string, fileId: string, line: number, oldContent: string, newContent: string) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState) return;

        const player = gameState.players.find(p => p.id === socket.id);
        if (!player) return;

        const editAction: EditAction = {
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
            newContent, // Add this
        });
    });

    socket.on('send-message', (lobbyKey: string, content: string) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState) return;

        const player = gameState.players.find(p => p.id === socket.id);
        if (!player) return;

        const message: Message = {
            id: Date.now().toString(),
            playerId: player.id,
            playerName: player.name,
            playerColor: player.color,
            content,
            timestamp: new Date(),
        };
        io.to(lobbyKey).emit('new-message', message);
    });

    socket.on('submit-task', (lobbyKey: string, taskId: string, success: boolean) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState) return;

        if (success) {
            if (gameState.tasks) {
                const task = gameState.tasks.find(t => t.id === taskId);
                if (task && task.status !== 'completed') {
                    task.status = 'completed';
                    // Count tasks done this sprint; rounding a running total never reaches 100 for some task counts (e.g. 3, 7, 9).
                    gameState.sprintTasksCompleted = (gameState.sprintTasksCompleted || 0) + 1;
                    gameState.sprintProgress = Math.min(100, Math.round(100 * gameState.sprintTasksCompleted / (gameState.settings.taskCount || 8)));
                    gameState.tasksCompleted++;
                }
            }

            if (gameState.sprintProgress >= 100) {
                if (gameState.currentSprint < gameState.settings.totalSprints) {
                    // Start next sprint
                    gameState.currentSprint++;
                    gameState.sprintProgress = 0;
                    gameState.sprintTasksCompleted = 0;
                    gameState.timer = gameState.settings.timerDuration;
                    io.to(lobbyKey).emit('new-message', {
                        id: 'system-' + Date.now(),
                        playerId: 'SYSTEM',
                        playerName: 'SYSTEM',
                        playerColor: '#ffffff',
                        content: `🏁 Sprint ${gameState.currentSprint - 1} completed! Starting Sprint ${gameState.currentSprint}...`,
                        timestamp: new Date()
                    });
                } else {
                    // End game
                    gameState.status = 'ended';
                    gameState.winner = 'engineers';
                    io.to(lobbyKey).emit('game-over', { winner: 'engineers', reason: 'Feature Shipped! All sprints completed!' });
                }
            }
            io.to(lobbyKey).emit('state-update', gameState);
        }
    });

    socket.on('trigger-sabotage', (lobbyKey: string, type: string) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState) return;

        const player = gameState.players.find(p => p.id === socket.id);
        if (player?.role !== 'impostor') return;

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

        const minimalSabotages = ['syntax_error', 'off_by_one', 'typo_variable', 'wrong_operator'];
        const subtle = minimalSabotages.includes(type);

        const sabotage: ActiveSabotage = {
            type,
            startTime: now,
            duration: subtle ? 0 : 30000,
            subtle,
        };

        gameState.activeSabotages.push(sabotage);
        gameState.sabotageState.remainingUses--;
        gameState.sabotageState.cooldownEnd = now + (gameState.settings.sabotageCooldown * 1000);
        gameState.sabotageState.history.push({ type, timestamp: now, playerId: socket.id });

        // If subtle/silent, we don't announce it to everyone, just update state
        // The client (impostor) will receive the state update and can confirm it happened
        // But we DO emit to the impostor so they know it worked
        socket.emit('sabotage-triggered', { type, subtle: true }); // Confirm to impostor

        if (!subtle) {
            // For obvious ones, we announce it
            io.to(lobbyKey).emit('sabotage-triggered', { type, subtle: false });
        }

        io.to(lobbyKey).emit('state-update', gameState);

        // Auto-remove after duration
        setTimeout(() => {
            gameState.activeSabotages = gameState.activeSabotages.filter(s => s.type !== type);
            io.to(lobbyKey).emit('state-update', gameState);
        }, sabotage.duration);
    });

    socket.on('return-to-lobby', (lobbyKey: string) => {
        const gameState = lobbies.get(lobbyKey);
        if (!gameState) return;

        // Allow anyone to return to lobby if game is ended, otherwise only host
        if (gameState.status !== 'ended' && socket.id !== gameState.hostId) return;

        // Clear all timers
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
                } else {
                    // Migrate host if host left
                    if (gameState.hostId === socket.id && gameState.players.length > 0) {
                        gameState.hostId = gameState.players[0]!.id;
                    }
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
