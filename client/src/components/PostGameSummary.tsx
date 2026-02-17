import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Trophy,
    Skull,
    Users,
    FileCode,
    AlertTriangle,
    Clock,
    TrendingUp,
    Eye,
    Play,
    Pause,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { clsx } from 'clsx';

interface EditAction {
    timestamp: number;
    fileId: string;
    line: number;
    oldContent: string;
    newContent: string;
    playerId: string;
    playerName: string;
    playerColor: string;
}

interface SabotageAction {
    type: string;
    timestamp: number;
    playerId: string;
    playerName: string;
    subtle: boolean;
}

interface PlayerResult {
    id: string;
    name: string;
    color: string;
    role: 'engineer' | 'impostor' | 'sprint_leader' | 'debugger' | 'reviewer';
    isAlive: boolean;
    tasksCompleted: number;
    editsCount: number;
    sabotagesTriggered: number;
    votesReceived: number;
    wasEjected: boolean;
}

interface PostGameSummaryProps {
    winner: 'engineers' | 'impostor';
    players: PlayerResult[];
    editTimeline: EditAction[];
    sabotageHistory: SabotageAction[];
    gameDuration: number;
    tasksCompletedTotal: number;
    tasksRequired: number;
    onPlayAgain: () => void;
    onReturnToLobby: () => void;
}

const PostGameSummary: React.FC<PostGameSummaryProps> = ({
    winner,
    players,
    editTimeline,
    sabotageHistory,
    gameDuration,
    tasksCompletedTotal,
    tasksRequired,
    onPlayAgain,
    onReturnToLobby
}) => {
    const [activeSection, setActiveSection] = useState<'overview' | 'players' | 'timeline'>('overview');
    const [timelineIndex, setTimelineIndex] = useState(0);
    const [isReplaying, setIsReplaying] = useState(false);

    const engineers = players.filter(p => p.role !== 'impostor');
    const impostors = players.filter(p => p.role === 'impostor');

    const formatDuration = (ms: number) => {
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        return `${minutes}m ${seconds}s`;
    };

    const mvpEngineer = engineers.reduce((best, p) =>
        p.tasksCompleted > (best?.tasksCompleted || 0) ? p : best, engineers[0]);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-bg-dark/95 backdrop-blur-xl p-8"
        >
            <div className="w-full max-w-4xl bg-bg-card rounded-2xl border border-border-dim overflow-hidden">
                {/* Winner Banner */}
                <div className={clsx(
                    "p-8 text-center",
                    winner === 'engineers'
                        ? "bg-gradient-to-r from-accent-primary/20 to-accent-secondary/20"
                        : "bg-gradient-to-r from-accent-danger/20 to-purple-500/20"
                )}>
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', delay: 0.2 }}
                    >
                        {winner === 'engineers' ? (
                            <Trophy size={64} className="text-accent-primary mx-auto mb-4" />
                        ) : (
                            <Skull size={64} className="text-accent-danger mx-auto mb-4" />
                        )}
                    </motion.div>
                    <h1 className={clsx(
                        "text-4xl font-black tracking-tight mb-2",
                        winner === 'engineers' ? "text-accent-primary" : "text-accent-danger"
                    )}>
                        {winner === 'engineers' ? 'ENGINEERS WIN!' : 'IMPOSTORS WIN!'}
                    </h1>
                    <p className="text-text-secondary">
                        {winner === 'engineers'
                            ? 'The codebase is safe. All tasks completed successfully!'
                            : 'The impostor has sabotaged the sprint!'}
                    </p>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-border-dim">
                    {(['overview', 'players', 'timeline'] as const).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveSection(tab)}
                            className={clsx(
                                "flex-1 py-3 text-sm font-bold uppercase tracking-wider transition-colors",
                                activeSection === tab
                                    ? "text-accent-secondary border-b-2 border-accent-secondary"
                                    : "text-text-secondary hover:text-text-primary"
                            )}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="p-6 max-h-[400px] overflow-y-auto terminal-scroll">
                    {/* Overview */}
                    {activeSection === 'overview' && (
                        <div className="grid grid-cols-2 gap-6">
                            {/* Stats */}
                            <div className="space-y-4">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-text-secondary">
                                    Game Stats
                                </h3>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-bg-dark/50 rounded-lg p-3">
                                        <Clock size={16} className="text-accent-secondary mb-1" />
                                        <p className="text-xl font-bold">{formatDuration(gameDuration)}</p>
                                        <p className="text-[10px] text-text-secondary">Duration</p>
                                    </div>
                                    <div className="bg-bg-dark/50 rounded-lg p-3">
                                        <FileCode size={16} className="text-accent-primary mb-1" />
                                        <p className="text-xl font-bold">{tasksCompletedTotal}/{tasksRequired}</p>
                                        <p className="text-[10px] text-text-secondary">Tasks</p>
                                    </div>
                                    <div className="bg-bg-dark/50 rounded-lg p-3">
                                        <TrendingUp size={16} className="text-blue-400 mb-1" />
                                        <p className="text-xl font-bold">{editTimeline.length}</p>
                                        <p className="text-[10px] text-text-secondary">Total Edits</p>
                                    </div>
                                    <div className="bg-bg-dark/50 rounded-lg p-3">
                                        <AlertTriangle size={16} className="text-accent-danger mb-1" />
                                        <p className="text-xl font-bold">{sabotageHistory.length}</p>
                                        <p className="text-[10px] text-text-secondary">Sabotages</p>
                                    </div>
                                </div>
                            </div>

                            {/* Impostors Revealed */}
                            <div className="space-y-4">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-text-secondary">
                                    Impostors Revealed
                                </h3>
                                <div className="space-y-2">
                                    {impostors.map(player => (
                                        <div
                                            key={player.id}
                                            className="flex items-center gap-3 p-3 rounded-lg bg-accent-danger/10 border border-accent-danger/30"
                                        >
                                            <div
                                                className="w-10 h-10 rounded-full flex items-center justify-center font-bold"
                                                style={{ backgroundColor: player.color }}
                                            >
                                                {player.name[0]}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-accent-danger">{player.name}</p>
                                                <p className="text-[10px] text-text-secondary">
                                                    {player.sabotagesTriggered} sabotages •
                                                    {player.wasEjected ? ' Ejected' : ' Survived'}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {mvpEngineer && (
                                    <div className="mt-4">
                                        <h3 className="text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">
                                            MVP Engineer
                                        </h3>
                                        <div className="flex items-center gap-3 p-3 rounded-lg bg-accent-primary/10 border border-accent-primary/30">
                                            <div
                                                className="w-10 h-10 rounded-full flex items-center justify-center font-bold"
                                                style={{ backgroundColor: mvpEngineer.color }}
                                            >
                                                {mvpEngineer.name[0]}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-accent-primary">{mvpEngineer.name}</p>
                                                <p className="text-[10px] text-text-secondary">
                                                    {mvpEngineer.tasksCompleted} tasks completed
                                                </p>
                                            </div>
                                            <Trophy size={20} className="text-yellow-400" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Players */}
                    {activeSection === 'players' && (
                        <div className="space-y-3">
                            {players.map(player => (
                                <div
                                    key={player.id}
                                    className={clsx(
                                        "flex items-center gap-4 p-4 rounded-xl border",
                                        player.role === 'impostor'
                                            ? "bg-accent-danger/5 border-accent-danger/20"
                                            : "bg-bg-dark/30 border-border-dim"
                                    )}
                                >
                                    <div
                                        className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold relative"
                                        style={{ backgroundColor: player.color }}
                                    >
                                        {player.name[0]}
                                        {!player.isAlive && (
                                            <div className="absolute inset-0 bg-bg-dark/70 rounded-full flex items-center justify-center">
                                                <Skull size={16} className="text-text-secondary" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold">{player.name}</span>
                                            <span className={clsx(
                                                "text-[10px] px-2 py-0.5 rounded-full font-bold uppercase",
                                                player.role === 'impostor'
                                                    ? "bg-accent-danger/20 text-accent-danger"
                                                    : player.role === 'sprint_leader'
                                                        ? "bg-yellow-400/20 text-yellow-400"
                                                        : player.role === 'debugger'
                                                            ? "bg-purple-400/20 text-purple-400"
                                                            : player.role === 'reviewer'
                                                                ? "bg-cyan-400/20 text-cyan-400"
                                                                : "bg-accent-primary/20 text-accent-primary"
                                            )}>
                                                {player.role?.replace('_', ' ')}
                                            </span>
                                        </div>
                                        <div className="flex gap-4 mt-1 text-xs text-text-secondary">
                                            <span>📝 {player.editsCount} edits</span>
                                            <span>✅ {player.tasksCompleted} tasks</span>
                                            {player.role === 'impostor' && (
                                                <span className="text-accent-danger">
                                                    💣 {player.sabotagesTriggered} sabotages
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    {player.wasEjected && (
                                        <span className="text-[10px] text-text-secondary">Ejected</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Timeline */}
                    {activeSection === 'timeline' && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-text-secondary">
                                    Edit Timeline ({editTimeline.length} events)
                                </h3>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setTimelineIndex(Math.max(0, timelineIndex - 1))}
                                        className="p-1 rounded hover:bg-bg-hover"
                                        disabled={timelineIndex === 0}
                                    >
                                        <ChevronLeft size={16} />
                                    </button>
                                    <span className="text-xs">
                                        {timelineIndex + 1} / {Math.ceil(editTimeline.length / 10) || 1}
                                    </span>
                                    <button
                                        onClick={() => setTimelineIndex(Math.min(
                                            Math.ceil(editTimeline.length / 10) - 1,
                                            timelineIndex + 1
                                        ))}
                                        className="p-1 rounded hover:bg-bg-hover"
                                        disabled={timelineIndex >= Math.ceil(editTimeline.length / 10) - 1}
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-1">
                                {editTimeline
                                    .slice(timelineIndex * 10, (timelineIndex + 1) * 10)
                                    .map((edit, i) => (
                                        <div
                                            key={i}
                                            className="flex items-center gap-3 p-2 rounded bg-bg-dark/30 text-xs"
                                        >
                                            <div
                                                className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold"
                                                style={{ backgroundColor: edit.playerColor }}
                                            >
                                                {edit.playerName[0]}
                                            </div>
                                            <div className="flex-1">
                                                <span className="font-medium">{edit.playerName}</span>
                                                <span className="text-text-secondary"> edited </span>
                                                <span className="text-accent-secondary font-mono">
                                                    {edit.fileId}:{edit.line}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="p-4 border-t border-border-dim flex gap-3">
                    <button
                        onClick={onReturnToLobby}
                        className="flex-1 py-3 rounded-lg bg-bg-dark/50 hover:bg-bg-dark text-text-secondary hover:text-text-primary transition-colors font-bold"
                    >
                        Return to Lobby
                    </button>
                    <button
                        onClick={onPlayAgain}
                        className="flex-1 py-3 rounded-lg bg-accent-primary hover:bg-accent-primary/90 text-bg-dark font-bold transition-colors"
                    >
                        Play Again
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default PostGameSummary;
