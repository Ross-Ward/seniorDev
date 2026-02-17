import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BarChart3,
    Clock,
    AlertTriangle,
    FileCode,
    User,
    TrendingUp,
    Shield,
    Eye,
    ChevronDown,
    ChevronUp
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

interface SuspiciousAction {
    playerId: string;
    playerName: string;
    playerColor: string;
    type: 'sabotage' | 'edit_pattern' | 'absence' | 'rapid_changes';
    description: string;
    severity: 'low' | 'medium' | 'high';
    timestamp: number;
}

interface PlayerStats {
    playerId: string;
    playerName: string;
    playerColor: string;
    role: string | null;
    editsCount: number;
    tasksCompleted: number;
    linesChanged: number;
    suspiciousActions: number;
    meetingsCalledagainst: number;
}

interface AnalyticsPanelProps {
    editTimeline: EditAction[];
    suspiciousActions: SuspiciousAction[];
    playerStats: PlayerStats[];
    isPostGame?: boolean;
    revealRoles?: boolean;
}

const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({
    editTimeline,
    suspiciousActions,
    playerStats,
    isPostGame = false,
    revealRoles = false
}) => {
    const [activeTab, setActiveTab] = useState<'timeline' | 'players' | 'suspicious'>('players');
    const [isExpanded, setIsExpanded] = useState(true);

    const formatTime = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };

    const formatTimeAgo = (timestamp: number) => {
        const seconds = Math.floor((Date.now() - timestamp) / 1000);
        if (seconds < 60) return `${seconds}s ago`;
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        return `${Math.floor(seconds / 3600)}h ago`;
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'high': return 'text-accent-danger bg-accent-danger/10 border-accent-danger/30';
            case 'medium': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
            default: return 'text-text-secondary bg-bg-dark/50 border-border-dim';
        }
    };

    return (
        <div className="bg-bg-card border border-border-dim rounded-xl overflow-hidden">
            {/* Header */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-bg-hover/30 transition-colors"
            >
                <div className="flex items-center gap-2">
                    <BarChart3 size={16} className="text-accent-secondary" />
                    <h3 className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-text-secondary">
                        {isPostGame ? 'Game Analytics' : 'Sprint Analytics'}
                    </h3>
                </div>
                {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        {/* Tabs */}
                        <div className="flex border-b border-border-dim">
                            {(['players', 'timeline', 'suspicious'] as const).map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={clsx(
                                        "flex-1 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors",
                                        activeTab === tab
                                            ? "text-accent-secondary border-b-2 border-accent-secondary"
                                            : "text-text-secondary hover:text-text-primary"
                                    )}
                                >
                                    {tab === 'suspicious' ? '⚠️' : tab === 'timeline' ? '📝' : '👥'} {tab}
                                </button>
                            ))}
                        </div>

                        <div className="p-3 max-h-64 overflow-y-auto terminal-scroll">
                            {/* Players Tab */}
                            {activeTab === 'players' && (
                                <div className="space-y-2">
                                    {playerStats.map(player => (
                                        <div
                                            key={player.playerId}
                                            className="flex items-center gap-3 p-2 rounded-lg bg-bg-dark/30 hover:bg-bg-dark/50 transition-colors"
                                        >
                                            <div
                                                className="w-8 h-8 rounded-full flex items-center justify-center text-bg-dark font-bold text-xs"
                                                style={{ backgroundColor: player.playerColor }}
                                            >
                                                {player.playerName[0]?.toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-medium truncate">
                                                        {player.playerName}
                                                    </span>
                                                    {revealRoles && player.role && (
                                                        <span className={clsx(
                                                            "text-[8px] px-1.5 py-0.5 rounded uppercase font-bold",
                                                            player.role === 'impostor'
                                                                ? "bg-accent-danger/20 text-accent-danger"
                                                                : "bg-accent-primary/20 text-accent-primary"
                                                        )}>
                                                            {player.role}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-3 text-[10px] text-text-secondary mt-0.5">
                                                    <span>📝 {player.editsCount} edits</span>
                                                    <span>✅ {player.tasksCompleted} tasks</span>
                                                    {player.suspiciousActions > 0 && (
                                                        <span className="text-yellow-400">
                                                            ⚠️ {player.suspiciousActions}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Timeline Tab */}
                            {activeTab === 'timeline' && (
                                <div className="space-y-1">
                                    {editTimeline.length === 0 ? (
                                        <p className="text-xs text-text-secondary text-center py-4">
                                            No edits recorded yet
                                        </p>
                                    ) : (
                                        editTimeline.slice(-20).reverse().map((edit, i) => (
                                            <div
                                                key={i}
                                                className="flex items-start gap-2 p-2 rounded bg-bg-dark/20 text-xs"
                                            >
                                                <div
                                                    className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                                                    style={{ backgroundColor: edit.playerColor }}
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium">{edit.playerName}</span>
                                                        <span className="text-text-secondary">
                                                            edited line {edit.line}
                                                        </span>
                                                    </div>
                                                    <div className="text-[10px] text-text-secondary font-mono truncate">
                                                        {edit.fileId}
                                                    </div>
                                                </div>
                                                <span className="text-[10px] text-text-secondary flex-shrink-0">
                                                    {formatTimeAgo(edit.timestamp)}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {/* Suspicious Tab */}
                            {activeTab === 'suspicious' && (
                                <div className="space-y-2">
                                    {suspiciousActions.length === 0 ? (
                                        <div className="text-center py-4">
                                            <Shield size={24} className="text-accent-primary mx-auto mb-2 opacity-50" />
                                            <p className="text-xs text-text-secondary">
                                                No suspicious activity detected
                                            </p>
                                        </div>
                                    ) : (
                                        suspiciousActions.map((action, i) => (
                                            <div
                                                key={i}
                                                className={clsx(
                                                    "p-2 rounded-lg border",
                                                    getSeverityColor(action.severity)
                                                )}
                                            >
                                                <div className="flex items-center gap-2 mb-1">
                                                    <div
                                                        className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
                                                        style={{ backgroundColor: action.playerColor }}
                                                    >
                                                        {action.playerName[0]}
                                                    </div>
                                                    <span className="text-xs font-medium">
                                                        {action.playerName}
                                                    </span>
                                                    <span className={clsx(
                                                        "text-[8px] px-1.5 py-0.5 rounded uppercase font-bold ml-auto",
                                                        getSeverityColor(action.severity)
                                                    )}>
                                                        {action.severity}
                                                    </span>
                                                </div>
                                                <p className="text-[10px] opacity-80">
                                                    {action.description}
                                                </p>
                                                <span className="text-[9px] opacity-60">
                                                    {formatTime(action.timestamp)}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AnalyticsPanel;
