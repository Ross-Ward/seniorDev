import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Clock, Vote, X, SkipForward } from 'lucide-react';
import { clsx } from 'clsx';

interface Player {
    id: string;
    name: string;
    color: string;
    isAlive: boolean;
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

interface MeetingModalProps {
    isOpen: boolean;
    meeting: Meeting | null;
    players: Player[];
    currentPlayerId: string;
    hasVoted: boolean;
    onVote: (playerId: string | null) => void;
    votedPlayers: Set<string>;
}

const MeetingModal: React.FC<MeetingModalProps> = ({
    isOpen,
    meeting,
    players,
    currentPlayerId,
    hasVoted,
    onVote,
    votedPlayers,
}) => {
    if (!isOpen || !meeting) return null;

    const alivePlayers = players.filter(p => p.isAlive && p.id !== currentPlayerId);
    const currentPlayer = players.find(p => p.id === currentPlayerId);
    const isDead = currentPlayer && !currentPlayer.isAlive;
    const canVote = meeting.phase === 'voting' && !hasVoted && !isDead;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-bg-dark/95 backdrop-blur-lg flex items-center justify-center p-4"
            >
                <motion.div
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    className="w-full max-w-2xl bg-bg-card border border-border-dim rounded-2xl overflow-hidden shadow-2xl"
                >
                    {/* Header */}
                    <div className="bg-gradient-to-r from-accent-secondary/20 to-accent-primary/20 p-6 text-center border-b border-border-dim">
                        <h2 className="text-2xl font-black uppercase tracking-widest text-white mb-2">
                            {meeting.phase === 'results' ? 'Vote Results' : 'Team Meeting'}
                        </h2>
                        <p className="text-sm text-text-secondary">{meeting.reason}</p>
                        <p className="text-xs text-text-secondary mt-1">Called by: {meeting.callerName}</p>
                        {isDead && (
                            <div className="mt-4 inline-block px-4 py-1 bg-accent-danger/20 border border-accent-danger/40 rounded-full">
                                <span className="text-xs font-bold text-accent-danger uppercase tracking-tighter animate-pulse">
                                    💀 DECEASED - OBSERVER MODE
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Timer */}
                    <div className="flex items-center justify-center gap-2 py-3 bg-bg-dark/50 border-b border-border-dim">
                        <Clock size={16} className="text-accent-secondary" />
                        <span className="font-mono text-lg font-bold">
                            {Math.floor(meeting.timeRemaining / 60)}:{String(meeting.timeRemaining % 60).padStart(2, '0')}
                        </span>
                        <span className={clsx(
                            "text-xs uppercase font-bold px-2 py-0.5 rounded",
                            meeting.phase === 'discussion' ? "bg-accent-secondary/20 text-accent-secondary" :
                                meeting.phase === 'voting' ? "bg-accent-danger/20 text-accent-danger" :
                                    "bg-accent-primary/20 text-accent-primary"
                        )}>
                            {meeting.phase}
                        </span>
                    </div>

                    {/* Results Phase */}
                    {meeting.phase === 'results' && meeting.result && (
                        <div className="p-8 text-center">
                            {meeting.result.action === 'eject' && meeting.result.ejectedId ? (
                                <>
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: 'spring', delay: 0.2 }}
                                        className="text-5xl mb-4"
                                    >
                                        👋
                                    </motion.div>
                                    <h3 className="text-xl font-bold text-text-primary mb-2">
                                        {players.find(p => p.id === meeting.result!.ejectedId)?.name} was ejected
                                    </h3>
                                    <p className={clsx(
                                        "text-lg font-bold",
                                        meeting.result.wasImpostor ? "text-accent-primary" : "text-accent-danger"
                                    )}>
                                        {meeting.result.wasImpostor ?
                                            "They were the Impostor!" :
                                            "They were NOT the Impostor..."}
                                    </p>
                                </>
                            ) : meeting.result.action === 'push' && meeting.result.pushResult ? (
                                <div className="mt-4 p-4 rounded-xl bg-accent-primary/5 border border-accent-primary/20">
                                    <h3 className="text-xl font-bold text-accent-primary mb-2 flex items-center justify-center gap-2">
                                        🚀 Code Pushed to Prod
                                    </h3>
                                    <div className="flex justify-center gap-6 mt-4">
                                        <div className="text-center">
                                            <p className="text-2xl font-black">{meeting.result.pushResult.totalAttempted}</p>
                                            <p className="text-[10px] uppercase text-text-secondary">Submitted</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-2xl font-black text-accent-primary">{meeting.result.pushResult.correct}</p>
                                            <p className="text-[10px] uppercase text-text-secondary">Pushed</p>
                                        </div>
                                        {meeting.result.pushResult.errors && (
                                            <div className="text-center">
                                                <p className="text-2xl font-black text-accent-danger">!</p>
                                                <p className="text-[10px] uppercase text-text-secondary">Errors</p>
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-xs text-text-secondary mt-4 italic">
                                        {meeting.result.pushResult.errors
                                            ? "Critical errors detected in production! Some logic was broken."
                                            : "Deployment successful. Progress increased."}
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: 'spring', delay: 0.2 }}
                                        className="text-5xl mb-4"
                                    >
                                        🤷
                                    </motion.div>
                                    <h3 className="text-xl font-bold text-text-primary mb-2">
                                        No one was ejected
                                    </h3>
                                    <p className="text-text-secondary">
                                        It was a tie or everyone skipped
                                    </p>
                                </>
                            )}
                        </div>
                    )}

                    {/* Voting Phase */}
                    {(meeting.phase === 'discussion' || meeting.phase === 'voting') && (
                        <div className="p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <Vote size={14} className="text-text-secondary" />
                                <h3 className="text-xs font-bold uppercase tracking-widest text-text-secondary">
                                    {meeting.phase === 'discussion' ? 'Discuss - Who is suspicious?' : 'Vote - Who is the impostor?'}
                                </h3>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-4">
                                {alivePlayers.map((player) => (
                                    <button
                                        key={player.id}
                                        onClick={() => canVote && onVote(player.id)}
                                        disabled={!canVote}
                                        className={clsx(
                                            "flex items-center gap-3 p-3 rounded-lg border transition-all",
                                            canVote
                                                ? "hover:border-accent-danger/50 hover:bg-accent-danger/5 cursor-pointer"
                                                : "opacity-50 cursor-not-allowed",
                                            votedPlayers.has(player.id) && "ring-2 ring-accent-secondary"
                                        )}
                                        style={{ borderColor: `${player.color}30` }}
                                    >
                                        <div
                                            className="w-8 h-8 rounded-full flex items-center justify-center text-bg-dark font-bold text-xs"
                                            style={{ backgroundColor: player.color }}
                                        >
                                            {player.name[0].toUpperCase()}
                                        </div>
                                        <div className="flex-1 text-left">
                                            <div className="text-sm font-medium text-text-primary">{player.name}</div>
                                            <div className="text-[10px] text-text-secondary">
                                                {votedPlayers.has(player.id) ? 'Has voted' : 'Waiting...'}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                {/* Skip Vote Button */}
                                <button
                                    onClick={() => canVote && onVote(null)}
                                    disabled={!canVote}
                                    className={clsx(
                                        "flex items-center justify-center gap-2 p-3 rounded-lg border border-border-dim transition-all",
                                        canVote
                                            ? "hover:bg-bg-hover cursor-pointer"
                                            : "opacity-50 cursor-not-allowed"
                                    )}
                                >
                                    <SkipForward size={16} className="text-text-secondary" />
                                    <span className="text-sm text-text-secondary">Skip Vote</span>
                                </button>

                                {/* Push to Production Button */}
                                <button
                                    onClick={() => canVote && onVote('push_to_prod')}
                                    disabled={!canVote}
                                    className={clsx(
                                        "flex items-center justify-center gap-2 p-3 rounded-lg border border-accent-primary/20 bg-accent-primary/5 transition-all text-accent-primary font-bold",
                                        canVote
                                            ? "hover:bg-accent-primary/10 cursor-pointer"
                                            : "opacity-50 cursor-not-allowed"
                                    )}
                                >
                                    <Vote size={16} />
                                    <span className="text-sm">Push to Prod</span>
                                </button>
                            </div>

                            {hasVoted && (
                                <div className="mt-4 text-center text-sm text-accent-primary">
                                    ✓ Your vote has been cast
                                </div>
                            )}

                            {meeting.phase === 'discussion' && (
                                <div className="mt-4 text-center text-xs text-text-secondary animate-pulse">
                                    Voting will begin shortly...
                                </div>
                            )}
                        </div>
                    )}

                    {/* Player Status */}
                    <div className="border-t border-border-dim p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Users size={12} className="text-text-secondary" />
                            <span className="text-[10px] font-bold uppercase tracking-widest text-text-secondary">
                                Team Status
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {players.map((player) => (
                                <div
                                    key={player.id}
                                    className={clsx(
                                        "flex items-center gap-1.5 px-2 py-1 rounded text-xs",
                                        player.isAlive ? "bg-bg-dark" : "bg-accent-danger/10 opacity-50"
                                    )}
                                >
                                    <div
                                        className="w-2 h-2 rounded-full"
                                        style={{ backgroundColor: player.color }}
                                    />
                                    <span className={clsx(
                                        !player.isAlive && "line-through"
                                    )}>
                                        {player.name}
                                    </span>
                                    {!player.isAlive && (
                                        <X size={10} className="text-accent-danger" />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default MeetingModal;
