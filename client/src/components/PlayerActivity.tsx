import React from 'react';
import { Eye, Edit3, Clock } from 'lucide-react';
import { clsx } from 'clsx';

interface PlayerActivity {
    id: string;
    name: string;
    color: string;
    currentFile: string | null;
    currentLine: number | null;
    lastActivity: number;
}

interface PlayerActivityPanelProps {
    players: PlayerActivity[];
    currentPlayerId: string;
}

const PlayerActivityPanel: React.FC<PlayerActivityPanelProps> = ({ players, currentPlayerId }) => {
    const getActivityStatus = (lastActivity: number) => {
        const now = Date.now();
        const diff = now - lastActivity;

        if (diff < 5000) return 'active';
        if (diff < 30000) return 'idle';
        return 'away';
    };

    const formatLastActivity = (lastActivity: number) => {
        const now = Date.now();
        const diff = Math.floor((now - lastActivity) / 1000);

        if (diff < 5) return 'Just now';
        if (diff < 60) return `${diff}s ago`;
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        return 'Inactive';
    };

    return (
        <div className="bg-bg-card border border-border-dim rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-border-dim flex items-center gap-2">
                <Eye size={14} className="text-accent-secondary" />
                <h3 className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-text-secondary">
                    Team Activity
                </h3>
            </div>
            <div className="p-2 space-y-1 max-h-48 overflow-y-auto terminal-scroll">
                {players.map((player) => {
                    const status = getActivityStatus(player.lastActivity);
                    const isCurrentPlayer = player.id === currentPlayerId;

                    return (
                        <div
                            key={player.id}
                            className={clsx(
                                "group relative p-2 rounded-lg transition-colors",
                                isCurrentPlayer ? "bg-bg-hover/50" : "hover:bg-bg-hover/30"
                            )}
                        >
                            <div className="flex items-center gap-3">
                                {/* Color avatar */}
                                <div className="relative">
                                    <div
                                        className="w-8 h-8 rounded-full flex items-center justify-center text-bg-dark font-bold text-xs"
                                        style={{ backgroundColor: player.color }}
                                    >
                                        {player.name[0].toUpperCase()}
                                    </div>
                                    {/* Activity indicator */}
                                    <div
                                        className={clsx(
                                            "absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-bg-card",
                                            status === 'active' && "bg-accent-primary animate-pulse",
                                            status === 'idle' && "bg-yellow-500",
                                            status === 'away' && "bg-text-secondary"
                                        )}
                                    />
                                </div>

                                {/* Player info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-medium text-text-primary truncate">
                                            {player.name}
                                        </span>
                                        {isCurrentPlayer && (
                                            <span className="text-[9px] text-text-secondary">(you)</span>
                                        )}
                                    </div>

                                    {/* Current activity */}
                                    <div className="flex items-center gap-1.5 text-[10px] text-text-secondary">
                                        {player.currentFile ? (
                                            <>
                                                <Edit3 size={10} className="text-accent-primary" />
                                                <span className="truncate">
                                                    {player.currentFile}
                                                    {player.currentLine && `:${player.currentLine}`}
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <Clock size={10} />
                                                <span>{formatLastActivity(player.lastActivity)}</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Hover tooltip with detailed info */}
                            <div className="absolute left-full ml-2 top-0 z-50 hidden group-hover:block">
                                <div className="bg-bg-dark border border-border-dim rounded-lg p-3 shadow-xl min-w-[180px]">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div
                                            className="w-3 h-3 rounded-full"
                                            style={{ backgroundColor: player.color }}
                                        />
                                        <span className="font-medium text-text-primary">{player.name}</span>
                                    </div>
                                    <div className="space-y-1 text-[10px]">
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">Status:</span>
                                            <span className={clsx(
                                                "capitalize font-medium",
                                                status === 'active' && "text-accent-primary",
                                                status === 'idle' && "text-yellow-500",
                                                status === 'away' && "text-text-secondary"
                                            )}>
                                                {status}
                                            </span>
                                        </div>
                                        {player.currentFile && (
                                            <>
                                                <div className="flex justify-between">
                                                    <span className="text-text-secondary">File:</span>
                                                    <span className="text-text-primary font-mono">{player.currentFile}</span>
                                                </div>
                                                {player.currentLine && (
                                                    <div className="flex justify-between">
                                                        <span className="text-text-secondary">Line:</span>
                                                        <span className="text-accent-secondary font-mono">{player.currentLine}</span>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">Last Activity:</span>
                                            <span className="text-text-primary">{formatLastActivity(player.lastActivity)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default PlayerActivityPanel;
