import { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import Lobby from './components/Lobby';
import Terminal from './components/Terminal';
import TaskList from './components/TaskList';
import CodeEditor from './components/CodeEditor';
import Chat from './components/Chat';
import MeetingModal from './components/MeetingModal';
import EmergencyButton from './components/EmergencyButton';
import PlayerActivityPanel from './components/PlayerActivity';
import SabotagePanel from './components/SabotagePanel';
import PostGameSummary from './components/PostGameSummary';
import { getRandomTasks, TASK_CATEGORIES } from './data/tasks';
import CategoryVoting from './components/CategoryVoting';
import MinigameRunner from './components/MinigameRunner';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Terminal as TerminalIcon,
  Clock,
  Code,
  Zap,
  Layout,
  Globe
} from 'lucide-react';
import { clsx } from 'clsx';

const socket: Socket = io(import.meta.env.VITE_SERVER_URL ?? 'http://localhost:3001');

interface GameSettings {
  timerDuration: number;
  impostorCount: number;
  taskCount: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
  emergencyCooldown: number;
  sabotageCooldown: number;
  sabotageLimit: number;
  categories: string[];
  enableHints: boolean;
  meetingDuration: number;
  realisticMode: boolean;
  totalSprints: number;
  emergencyMeetingLimit: number;
}

const DEFAULT_SETTINGS: GameSettings = {
  timerDuration: 600,
  impostorCount: 1,
  taskCount: 5,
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
}

interface Meeting {
  callerId: string;
  callerName: string;
  reason: string;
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
    };
  } | null;
}

interface Message {
  id: string;
  playerId: string;
  playerName: string;
  playerColor: string;
  content: string;
  timestamp: string;
}

interface GameState {
  players: Player[];
  status: 'lobby' | 'category_select' | 'playing' | 'meeting' | 'ended';
  settings: GameSettings;
  sprintProgress: number;
  currentSprint: number;
  timer: number;
  winner: 'engineers' | 'impostor' | null;
  activeSabotages: { type: string; subtle: boolean }[];
  currentMeeting: Meeting | null;
  hostId: string | null;
  lastMeetingEnd?: number;
  categoryVotes?: Record<string, string[]>;
  tasks?: any[];
  totalPushedTasks?: number;
  targetTasks?: number;
  selectedCategories?: string[];
  lobbyKey?: string;
  categorySelectionTimer?: number;
  sabotageState?: {
    remainingUses: number;
    cooldownEnd: number | null;
  };
}

function App() {
  const [gameState, setGameState] = useState<GameState>({
    players: [],
    status: 'lobby',
    settings: DEFAULT_SETTINGS,
    sprintProgress: 0,
    currentSprint: 1,
    timer: 0,
    winner: null,
    activeSabotages: [],
    currentMeeting: null,
    hostId: null,
  });

  const [logs, setLogs] = useState<{ type: 'info' | 'error' | 'success' | 'warn'; message: string; timestamp: Date }[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [currentCode, setCurrentCode] = useState('');
  const [localLobbyKey, setLocalLobbyKey] = useState('');
  const [myRole, setMyRole] = useState<'engineer' | 'impostor' | 'sprint_leader' | 'debugger' | 'reviewer' | null>(null);
  const [showRoleReveal, setShowRoleReveal] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [votedPlayers, setVotedPlayers] = useState<Set<string>>(new Set());
  const [emergencyCooldownEnd, setEmergencyCooldownEnd] = useState<number | null>(null);
  const [cheatUses, setCheatUses] = useState(2);
  const [isPeeking, setIsPeeking] = useState(false);

  // Derive current lobby key: local state first, then from server state
  const effectiveLobbyKey = localLobbyKey || gameState.lobbyKey || '';

  useEffect(() => {
    socket.on('state-update', (newState: GameState) => {
      const wasLobby = gameState.status === 'lobby' || gameState.status === 'category_select';
      const wasMeeting = gameState.status === 'meeting';

      setGameState(newState);

      const me = newState.players.find(p => p.id === socket.id);
      if (me) setMyRole(me.role);

      if (newState.lastMeetingEnd) {
        setEmergencyCooldownEnd(newState.lastMeetingEnd + (newState.settings.emergencyCooldown * 1000));
      }

      if (wasLobby && newState.status === 'playing') {
        setShowRoleReveal(true);
        setTimeout(() => setShowRoleReveal(false), 3000);
      }

      if (wasMeeting && newState.status === 'playing') {
        setHasVoted(false);
        setVotedPlayers(new Set());
      }
    });

    socket.on('request-new-tasks', () => {
      if (socket.id === gameState.hostId) {
        handleGenerateNewTasks();
      }
    });

    socket.on('player-activity', (players: any[]) => {
      setGameState(prev => ({
        ...prev,
        players: players
      }));
    });

    socket.on('timer-update', (timer: number) => {
      setGameState(prev => ({ ...prev, timer }));
    });

    socket.on('new-message', (message: Message) => {
      setMessages(prev => [...prev, message]);
    });

    socket.on('sabotage-triggered', ({ type, subtle }: { type: string; subtle: boolean }) => {
      if (!subtle) {
        addLog('warn', `SYSTEM ALERT: ${type} sabotage detected!`);
      }
    });

    socket.on('game-over', ({ winner, reason }: { winner: 'engineers' | 'impostor'; reason: string }) => {
      addLog(winner === 'engineers' ? 'success' : 'error', `SPRINT ENDED. ${reason}`);
    });

    socket.on('meeting-started', ({ callerName, reason }: { callerName: string; reason: string }) => {
      addLog('warn', `Meeting called by ${callerName}: ${reason}`);
      setHasVoted(false);
      setVotedPlayers(new Set());
    });

    socket.on('vote-cast', ({ voterId }: { voterId: string }) => {
      setVotedPlayers(prev => new Set([...prev, voterId]));
    });

    socket.on('meeting-result', (result: any) => {
      const { ejectedName, wasImpostor, action, pushResult } = result;
      if (action === 'eject' && ejectedName) {
        addLog(wasImpostor ? 'success' : 'error', `${ejectedName} was ejected. They were ${wasImpostor ? '' : 'NOT '}the impostor.`);
      } else if (action === 'push' && pushResult) {
        addLog(pushResult.errors ? 'warn' : 'success', `PRODUCTION PUSH: ${pushResult.correct}/${pushResult.totalAttempted} tasks succeeded.`);
      } else {
        addLog('info', 'No one was ejected. Skip/Tie.');
      }
    });

    socket.on('request-confirm-categories', () => {
      handleConfirmCategories();
    });

    socket.on('meeting-timer', (timeRemaining: number) => {
      setGameState(prev => {
        if (!prev.currentMeeting) return prev;
        return {
          ...prev,
          currentMeeting: { ...prev.currentMeeting, timeRemaining }
        };
      });
    });

    socket.on('voting-started', () => {
      setGameState(prev => {
        if (!prev.currentMeeting) return prev;
        return {
          ...prev,
          currentMeeting: { ...prev.currentMeeting, phase: 'voting' }
        };
      });
    });

    socket.on('emergency-error', (msg: string) => {
      addLog('error', msg);
    });

    return () => {
      socket.off('state-update');
      socket.off('request-new-tasks');
      socket.off('player-activity');
      socket.off('timer-update');
      socket.off('new-message');
      socket.off('sabotage-triggered');
      socket.off('game-over');
      socket.off('meeting-started');
      socket.off('vote-cast');
      socket.off('meeting-result');
      socket.off('meeting-timer');
      socket.off('voting-started');
      socket.off('emergency-error');
    };
  }, [gameState.status, gameState.hostId]);

  const addLog = (type: 'info' | 'error' | 'success' | 'warn', message: string) => {
    setLogs(prev => [{ type, message, timestamp: new Date() }, ...prev.slice(0, 49)]);
  };

  const handleJoinLobby = (name: string, key: string) => {
    setLocalLobbyKey(key);
    socket.emit('join-lobby', name, key);
  };

  const handleStartGame = () => {
    if (!effectiveLobbyKey) return;
    socket.emit('start-game', effectiveLobbyKey);
  };

  const handleUpdateSettings = (newSettings: Partial<GameSettings>) => {
    if (!effectiveLobbyKey) return;
    socket.emit('update-settings', effectiveLobbyKey, { ...gameState.settings, ...newSettings });
  };

  const handleVoteCategory = (categoryId: string) => {
    if (!effectiveLobbyKey) {
      addLog('error', 'Lobby key lost. Please wait for state recovery...');
      return;
    }
    socket.emit('vote-category', effectiveLobbyKey, categoryId);
  };

  const handleGenerateNewTasks = () => {
    const winners = gameState.selectedCategories && gameState.selectedCategories.length > 0
      ? gameState.selectedCategories
      : Object.keys(TASK_CATEGORIES).slice(0, 2);

    const finalTasks = getRandomTasks(
      gameState.settings.taskCount,
      winners,
      gameState.settings.realisticMode ? 'hard' : gameState.settings.difficulty
    ).map(t => ({
      ...t,
      status: 'pending',
    }));

    socket.emit('confirm-categories', effectiveLobbyKey, finalTasks);
  };

  const handleConfirmCategories = () => {
    if (!effectiveLobbyKey) {
      addLog('error', 'Lobby key lost. Cannot start sprint.');
      return;
    }

    const categories = Object.keys(TASK_CATEGORIES);
    const votes = gameState.categoryVotes || {};
    let maxVotes = 0;
    let winners: string[] = [];

    categories.forEach(catId => {
      const count = votes[catId]?.length || 0;
      if (count > maxVotes) {
        maxVotes = count;
        winners = [catId];
      } else if (count === maxVotes && count > 0) {
        winners.push(catId);
      }
    });

    if (winners.length === 0) {
      const shuffled = [...categories].sort(() => Math.random() - 0.5);
      winners = shuffled.slice(0, 2);
    }

    const finalTasks = getRandomTasks(
      gameState.settings.taskCount,
      winners,
      gameState.settings.realisticMode ? 'hard' : gameState.settings.difficulty
    ).map(t => ({
      ...t,
      status: 'pending',
    }));

    if (finalTasks.length === 0) {
      addLog('error', 'Failed to generate tasks. Retrying with random selection...');
      // Fallback: ignore constraints
      const fbTasks = getRandomTasks(gameState.settings.taskCount).map(t => ({ ...t, status: 'pending' }));
      socket.emit('confirm-categories', effectiveLobbyKey, fbTasks);
    } else {
      socket.emit('confirm-categories', effectiveLobbyKey, finalTasks);
    }
  };

  const handleSelectTask = (taskId: string) => {
    setActiveTaskId(taskId);
    const task = (gameState.tasks || []).find(t => t.id === taskId);
    if (task) setCurrentCode(task.code);
  };

  const handleCodeChange = (newCode: string) => {
    setCurrentCode(newCode);
    socket.emit('code-edit', effectiveLobbyKey, activeTaskId, 0, '', newCode);
  };

  const handleCommit = (forceSuccess = false) => {
    if (!activeTaskId) return;
    const task = gameState.tasks?.find(t => t.id === activeTaskId);
    if (!task) return;

    const isSuccess = forceSuccess || (currentCode.trim() === (task.solution || "").trim());

    if (isSuccess) {
      addLog('success', `Task "${task.title}" verified and committed!`);
      socket.emit('submit-task', effectiveLobbyKey, activeTaskId, true);
    } else {
      addLog('error', `Build failed for "${task.title}". Check your logic.`);
      socket.emit('submit-task', effectiveLobbyKey, activeTaskId, false);
    }
  };

  const handleVote = (votedId: string | null) => {
    setHasVoted(true);
    socket.emit('submit-vote', effectiveLobbyKey, votedId);
  };

  const handleCallEmergency = () => {
    socket.emit('call-emergency', effectiveLobbyKey);
  };

  const handleSabotageTrigger = (type: string, subtle: boolean) => {
    socket.emit('trigger-sabotage', effectiveLobbyKey, type, subtle);
  };

  const handleApplySabotage = (type: string) => {
    console.log('Applying subtle sabotage locally:', type);
  };

  const handlePeekSolution = () => {
    if (cheatUses <= 0 || isPeeking) return;
    setCheatUses(prev => prev - 1);
    setIsPeeking(true);
    setTimeout(() => setIsPeeking(false), 5000);
  };

  const currentTask = gameState.tasks?.find(t => t.id === activeTaskId);
  const me = gameState.players.find(p => p.id === socket.id);
  const isAlive = me?.isAlive;

  return (
    <div className="min-h-screen bg-bg-dark text-text-primary font-sans selection:bg-accent-primary/20">
      <AnimatePresence>
        {gameState.status === 'lobby' && (
          <Lobby
            players={gameState.players}
            onStart={handleStartGame}
            isHost={socket.id === gameState.hostId}
            settings={gameState.settings}
            onSettingsChange={handleUpdateSettings}
            onJoin={handleJoinLobby}
            lobbyKey={effectiveLobbyKey}
          />
        )}

        {gameState.status === 'category_select' && (
          <CategoryVoting
            categories={TASK_CATEGORIES}
            votes={gameState.categoryVotes || {}}
            onVote={handleVoteCategory}
            onConfirm={handleConfirmCategories}
            isHost={socket.id === gameState.hostId}
            timeRemaining={gameState.categorySelectionTimer}
          />
        )}

        {(gameState.status === 'playing' || gameState.status === 'meeting') && (
          <div className="h-screen flex flex-col overflow-hidden">
            {/* Header */}
            <header className="h-16 bg-bg-card border-b border-border-dim px-6 flex items-center justify-between z-10 shadow-lg">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <TerminalIcon className="text-accent-primary" size={20} />
                  <h1 className="font-black italic uppercase tracking-tighter text-xl">
                    Senior<span className="text-accent-primary">Dev</span>
                  </h1>
                </div>

                <div className="hidden md:flex items-center gap-4 bg-bg-dark/50 px-3 py-1.5 rounded-lg border border-border-dim">
                  <Globe size={14} className="text-text-secondary" />
                  <span className="text-[10px] font-mono text-text-secondary uppercase">Room: {effectiveLobbyKey}</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-2 mb-1">
                    <Layout size={12} className="text-accent-secondary" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-text-secondary">Production</span>
                    <span className="text-xs font-mono font-bold text-accent-secondary px-2 bg-accent-secondary/10 rounded">
                      {gameState.totalPushedTasks || 0} / {gameState.targetTasks || 5}
                    </span>
                  </div>
                  <div className="w-48 h-1 bg-bg-dark rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-accent-secondary"
                      initial={{ width: 0 }}
                      animate={{ width: `${((gameState.totalPushedTasks || 0) / (gameState.targetTasks || 5)) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="h-8 w-px bg-border-dim mx-2" />

                <div className="flex items-center gap-2 bg-bg-dark/50 px-4 py-2 rounded-lg border border-border-dim">
                  <Clock size={16} className="text-accent-secondary" />
                  <span className="font-mono text-lg font-bold tabular-nums">
                    {Math.floor(gameState.timer / 60)}:{String(gameState.timer % 60).padStart(2, '0')}
                  </span>
                </div>

                {isAlive && (
                  <div className="w-12 md:w-auto">
                    <EmergencyButton
                      onCallEmergency={handleCallEmergency}
                      cooldownEnd={emergencyCooldownEnd}
                      disabled={!isAlive}
                      cooldownDuration={gameState.settings.emergencyCooldown}
                    />
                  </div>
                )}
              </div>
            </header>

            <main className="flex-1 flex overflow-hidden">
              <div className="w-80 border-r border-border-dim flex flex-col bg-bg-dark/30">
                <div className="p-4 border-b border-border-dim bg-bg-card/50">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-text-secondary flex items-center gap-2">
                      <Zap size={14} className="text-accent-primary" />
                      Backlog
                    </h2>
                    <span className="text-[10px] font-mono bg-accent-primary/10 text-accent-primary px-2 py-0.5 rounded">
                      {gameState.tasks?.filter(t => t.status === 'completed').length || 0}/{gameState.tasks?.length || 0}
                    </span>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <TaskList
                    tasks={gameState.tasks || []}
                    onSelectTask={handleSelectTask}
                    activeTaskId={activeTaskId}
                    enableHints={gameState.settings.enableHints}
                  />
                </div>
              </div>

              <div className="flex-1 flex flex-col p-4 bg-bg-dark/20 overflow-hidden">
                {activeTaskId ? (
                  currentTask?.type === 'minigame' ? (
                    <MinigameRunner
                      task={currentTask}
                      onComplete={(success) => {
                        if (success) {
                          handleCommit(true);
                        }
                      }}
                    />
                  ) : (
                    <CodeEditor
                      code={currentCode}
                      onChange={handleCodeChange}
                      onRunTests={() => addLog('info', 'Running unit tests...')}
                      onCommit={handleCommit}
                      onCursorChange={(l, c) => socket.emit('cursor-move', effectiveLobbyKey, l, c)}
                      language="python"
                      otherPlayers={gameState.players.filter(p => p.id !== socket.id)}
                      isImpostor={myRole === 'impostor'}
                      onRevealSolution={handlePeekSolution}
                      solutionRevealed={isPeeking}
                      solution={currentTask?.solution || ""}
                      readOnly={!isAlive && myRole === 'impostor'}
                    />
                  )
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center opacity-40">
                    <Code size={64} className="mb-4 text-text-secondary" />
                    <h3 className="text-xl font-bold uppercase tracking-widest italic">Select a ticket to begin coding</h3>
                    <p className="text-sm">Collaborate with your team to reach production targets.</p>
                  </div>
                )}
              </div>

              <div className="w-80 border-l border-border-dim flex flex-col bg-bg-dark/30">
                <PlayerActivityPanel
                  players={gameState.players}
                  currentPlayerId={socket.id || ""}
                />

                {myRole === 'impostor' && isAlive && (
                  <SabotagePanel
                    onSabotage={handleSabotageTrigger}
                    onApplySabotage={handleApplySabotage}
                    sabotageState={gameState.sabotageState || { remainingUses: 3, cooldownEnd: null }}
                    disabled={!isAlive}
                  />
                )}

                <div className="flex-1 flex flex-col border-t border-border-dim min-h-0">
                  <Chat
                    messages={messages}
                    onSendMessage={(c) => socket.emit('send-message', effectiveLobbyKey, c)}
                    currentPlayerId={socket.id || ""}
                  />
                </div>
              </div>
            </main>

            <footer className="h-32 bg-bg-card border-t border-border-dim overflow-hidden">
              <Terminal logs={logs} />
            </footer>
          </div>
        )}
      </AnimatePresence>

      <MeetingModal
        isOpen={gameState.status === 'meeting'}
        meeting={gameState.currentMeeting}
        players={gameState.players}
        currentPlayerId={socket.id || ""}
        hasVoted={hasVoted}
        onVote={handleVote}
        votedPlayers={votedPlayers}
      />

      <AnimatePresence>
        {showRoleReveal && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
          >
            <div className={clsx(
              "px-12 py-8 rounded-2xl border-2 text-center shadow-2xl backdrop-blur-md",
              myRole === 'impostor' ? "bg-accent-danger/20 border-accent-danger text-accent-danger" : "bg-accent-primary/20 border-accent-primary text-accent-primary"
            )}>
              <h1 className="text-6xl font-black uppercase italic tracking-tighter mb-2">
                {myRole === 'impostor' ? 'IMPOSTOR' : 'ENGINEER'}
              </h1>
              <p className="text-xl opacity-80 font-bold uppercase tracking-widest">
                {myRole === 'impostor' ? 'Sabotage the codebase' : 'Fix the features'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {gameState.status === 'ended' && (
        <PostGameSummary
          winner={gameState.winner || 'engineers'}
          players={gameState.players.map(p => ({
            id: p.id,
            name: p.name,
            color: p.color,
            role: p.role || 'engineer',
            isAlive: p.isAlive,
            tasksCompleted: 0,
            editsCount: 0,
            sabotagesTriggered: 0,
            votesReceived: 0,
            wasEjected: !p.isAlive,
          }))}
          editTimeline={[]}
          sabotageHistory={[]}
          gameDuration={gameState.settings.timerDuration * 1000}
          tasksCompletedTotal={gameState.totalPushedTasks || 0}
          tasksRequired={gameState.targetTasks || 5}
          onPlayAgain={() => socket.emit('return-to-lobby', effectiveLobbyKey)}
          onReturnToLobby={() => socket.emit('return-to-lobby', effectiveLobbyKey)}
        />
      )}
    </div>
  );
}

export default App;
