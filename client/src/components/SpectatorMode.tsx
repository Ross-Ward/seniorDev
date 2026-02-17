import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Eye,
    Users,
    AlertTriangle,
    FileCode,
    Clock,
    MessageSquare,
    Activity,
    ChevronDown,
    ChevronUp,
    Maximize2,
    Minimize2
} from 'lucide-react';
import { clsx } from 'clsx';

interface Player {
    id: string;
    name: string;
    color: string;
    role: string | null;
    isAlive: boolean;
    currentFile: string | null;
    currentLine: number | null;
}

interface SpectatorModeProps {
    players: Player[];
    timer: number;
    sprintProgress: number;
    activeSabotages: { type: string; subtle: boolean }[];
    editTimeline: { playerName: string; playerColor: string; fileId: string; line: number; timestamp: number }[];
    gameStatus: string;
    revealRoles?: boolean; // Instructor can see all roles
}

const SpectatorMode: React.FC<SpectatorModeProps> = ({
    players,
    timer,
    sprintProgress,
    activeSabotages,
    editTimeline,
    gameStatus,
    revealRoles = true
}) => {
    const [expandedSection, setExpandedSection] = useState<'players' | 'activity' | null>('players');
    const [focusedPlayer, setFocusedPlayer] = useState<string | null>(null);
    const [isMinimized, setIsMinimized] = useState(false);

    const formatTimer = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const formatTimeAgo = (timestamp: number) => {
        const seconds = Math.floor((Date.now() - timestamp) / 1000);
        if (seconds < 60) return `${seconds}s`;
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
        return `${Math.floor(seconds / 3600)}h`;
    };

    const alivePlayers = players.filter(p => p.isAlive);
    const impostors = players.filter(p => p.role === 'impostor');
    const engineers = players.filter(p => p.role !== 'impostor');

    if (isMinimized) {
        return (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="fixed top-4 right-4 z-40"
            >
                <button
                    onClick={() => setIsMinimized(false)}
                    className="flex items-center gap-2 px-3 py-2 bg-bg-card border border-accent-secondary/30 rounded-lg hover:bg-bg-hover transition-colors"
                >
                    <Eye size={16} className="text-accent-secondary" />
                    <span className="text-xs font-bold uppercase tracking-wider text-accent-secondary">
                        Spectator
                    </span>
                    <Maximize2 size={14} className="text-text-secondary" />
                </button>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="fixed top-4 right-4 w-80 z-40 bg-bg-card border border-accent-secondary/30 rounded-xl overflow-hidden shadow-xl"
        >
            {/* Header */}
            <div className="p-3 bg-accent-secondary/10 border-b border-accent-secondary/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Eye size={16} className="text-accent-secondary" />
                    <h3 className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-accent-secondary">
                        Spectator Mode
                    </h3>
                </div>
                <button
                    onClick={() => setIsMinimized(true)}
                    className="p-1 hover:bg-bg-hover rounded transition-colors"
                >
                    <Minimize2 size={14} className="text-text-secondary" />
                </button>
            </div>

            {/* Game Status Bar */}
            <div className="p-3 bg-bg-dark/50 border-b border-border-dim flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                        <Clock size={12} className="text-text-secondary" />
                        <span className="text-sm font-mono font-bold">
                            {formatTimer(timer)}
                        </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Activity size={12} className="text-accent-primary" />
                        <span className="text-xs text-text-secondary">
                            {sprintProgress}%
                        </span>
                    </div>
                </div>
                <span className={clsx(
                    "text-[10px] px-2 py-0.5 rounded-full uppercase font-bold",
                    gameStatus === 'playing' ? "bg-accent-primary/20 text-accent-primary" :
                        gameStatus === 'meeting' ? "bg-yellow-400/20 text-yellow-400" :
                            "bg-text-secondary/20 text-text-secondary"
                )}>
                    {gameStatus}
                </span>
            </div>

            {/* Active Sabotages Alert */}
            {activeSabotages.length > 0 && (
                <div className="p-2 bg-accent-danger/10 border-b border-accent-danger/20">
                    <div className="flex items-center gap-2">
                        <AlertTriangle size={14} className="text-accent-danger animate-pulse" />
                        <span className="text-[10px] text-accent-danger font-medium">
                            {activeSabotages.length} active sabotage(s)
                        </span>
                    </div>
                </div>
            )}

            {/* Collapsible Sections */}
            <div className="max-h-96 overflow-y-auto terminal-scroll">
                {/* Players Section */}
                <div className="border-b border-border-dim">
                    <button
                        onClick={() => setExpandedSection(expandedSection === 'players' ? null : 'players')}
                        className="w-full p-2 flex items-center justify-between hover:bg-bg-hover/30 transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <Users size={12} className="text-text-secondary" />
                            <span className="text-xs font-medium">
                                Players ({alivePlayers.length}/{players.length} alive)
                            </span>
                        </div>
                        {expandedSection === 'players' ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </button>

                    {expandedSection === 'players' && (
                        <div className="p-2 space-y-1">
                            {players.map(player => (
                                <div
                                    key={player.id}
                                    onClick={() => setFocusedPlayer(
                                        focusedPlayer === player.id ? null : player.id
                                    )}
                                    className={clsx(
                                        "flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors",
                                        focusedPlayer === player.id
                                            ? "bg-accent-secondary/10 border border-accent-secondary/30"
                                            : "hover:bg-bg-dark/50",
                                        !player.isAlive && "opacity-50"
                                    )}
                                >
                                    <div
                                        className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold"
                                        style={{ backgroundColor: player.color }}
                                    >
                                        {player.name[0]}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs truncate">{player.name}</span>
                                            {revealRoles && player.role && (
                                                <span className={clsx(
                                                    "text-[8px] px-1 py-0.5 rounded uppercase font-bold",
                                                    player.role === 'impostor'
                                                        ? "bg-accent-danger/20 text-accent-danger"
                                                        : player.role === 'sprint_leader'
                                                            ? "bg-yellow-400/20 text-yellow-400"
                                                            : "bg-accent-primary/20 text-accent-primary"
                                                )}>
                                                    {player.role.replace('_', ' ')}
                                                </span>
                                            )}
                                        </div>
                                        {player.currentFile && (
                                            <p className="text-[9px] text-text-secondary truncate">
                                                📄 {player.currentFile}:{player.currentLine}
                                            </p>
                                        )}
                                    </div>
                                    {!player.isAlive && (
                                        <span className="text-[9px] text-accent-danger">💀</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Activity Section */}
                <div>
                    <button
                        onClick={() => setExpandedSection(expandedSection === 'activity' ? null : 'activity')}
                        className="w-full p-2 flex items-center justify-between hover:bg-bg-hover/30 transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <FileCode size={12} className="text-text-secondary" />
                            <span className="text-xs font-medium">
                                Recent Activity ({editTimeline.length})
                            </span>
                        </div>
                        {expandedSection === 'activity' ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </button>

                    {expandedSection === 'activity' && (
                        <div className="p-2 space-y-1">
                            {editTimeline.slice(-10).reverse().map((edit, i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-2 p-1.5 rounded bg-bg-dark/30 text-[10px]"
                                >
                                    <div
                                        className="w-4 h-4 rounded-full flex items-center justify-center text-[8px]"
                                        style={{ backgroundColor: edit.playerColor }}
                                    >
                                        {edit.playerName[0]}
                                    </div>
                                    <span className="text-text-secondary truncate flex-1">
                                        <span className="font-medium text-text-primary">{edit.playerName}</span>
                                        {' → '}
                                        <span className="font-mono">{edit.fileId}:{edit.line}</span>
                                    </span>
                                    <span className="text-text-secondary/50">
                                        {formatTimeAgo(edit.timestamp)}
                                    </span>
                                </div>
                            ))}
                            {editTimeline.length === 0 && (
                                <p className="text-[10px] text-text-secondary text-center py-2">
                                    No activity yet
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Team Summary */}
            {revealRoles && (
                <div className="p-2 bg-bg-dark/30 border-t border-border-dim flex items-center justify-around text-center">
                    <div>
                        <p className="text-xs font-bold text-accent-primary">
                            {engineers.filter(p => p.isAlive).length}
                        </p>
                        <p className="text-[8px] text-text-secondary uppercase tracking-wider">
                            Engineers
                        </p>
                    </div>
                    <div className="h-6 w-px bg-border-dim" />
                    <div>
                        <p className="text-xs font-bold text-accent-danger">
                            {impostors.filter(p => p.isAlive).length}
                        </p>
                        <p className="text-[8px] text-text-secondary uppercase tracking-wider">
                            Impostors
                        </p>
                    </div>
                </div>
            )}
        </motion.div>
    );
};

export default SpectatorMode;
