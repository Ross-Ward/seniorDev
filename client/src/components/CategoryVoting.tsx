import React from 'react';
import { motion } from 'framer-motion';
import { Check, Users } from 'lucide-react';
import { clsx } from 'clsx';
import { TASK_CATEGORIES } from '../data/tasks';

interface CategoryVotingProps {
    categories: typeof TASK_CATEGORIES;
    votes: Record<string, string[]>;
    onVote: (categoryId: string) => void;
    onConfirm: () => void;
    isHost: boolean;
    timeRemaining?: number;
}

const CategoryVoting: React.FC<CategoryVotingProps> = ({
    categories,
    votes,
    onVote,
    onConfirm,
    isHost,
    timeRemaining,
}) => {
    return (
        <div className="fixed inset-0 z-50 bg-bg-dark flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-2xl bg-bg-card border border-border-dim rounded-2xl overflow-hidden shadow-2xl"
            >
                <div className="bg-gradient-to-r from-accent-primary/20 to-accent-secondary/20 p-8 border-b border-border-dim text-center relative">
                    {timeRemaining !== undefined && (
                        <div className="absolute top-4 right-4 bg-bg-dark/80 px-3 py-1 rounded-full border border-border-dim flex items-center gap-2">
                            <div className={clsx("w-2 h-2 rounded-full animate-pulse", timeRemaining < 10 ? "bg-red-500" : "bg-accent-primary")} />
                            <span className="text-[10px] font-mono font-bold text-text-secondary uppercase">Auto-locking in: {timeRemaining}s</span>
                        </div>
                    )}
                    <h2 className="text-3xl font-black uppercase tracking-widest text-white mb-2 italic">
                        Category Selection
                    </h2>
                    <p className="text-text-secondary">Vote for the technologies you want to work with in this sprint.</p>
                </div>

                <div className="p-6 grid grid-cols-2 gap-4">
                    {Object.entries(categories).map(([id, cat]) => {
                        const voters = votes[id] || [];

                        return (
                            <button
                                key={id}
                                onClick={() => onVote(id)}
                                className={clsx(
                                    "relative p-4 rounded-xl border-2 transition-all group text-left h-full",
                                    voters.length > 0
                                        ? "bg-accent-primary/5 border-accent-primary/40 shadow-lg shadow-accent-primary/10"
                                        : "bg-bg-dark border-border-dim hover:border-border-dim/80"
                                )}
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <span className="text-2xl">{cat.icon}</span>
                                    {voters.length > 0 && (
                                        <div className="flex items-center gap-1 bg-accent-primary/20 text-accent-primary px-2 py-0.5 rounded-full text-[10px] font-bold">
                                            <Users size={10} />
                                            {voters.length}
                                        </div>
                                    )}
                                </div>
                                <div className="text-sm font-bold text-text-primary mb-1">{cat.name}</div>
                                <div className="text-[10px] text-text-secondary leading-relaxed opacity-80 group-hover:opacity-100 italic">
                                    {cat.description}
                                </div>

                                {/* Voter Bubbles */}
                                <div className="mt-3 flex -space-x-2 overflow-hidden">
                                    {voters.slice(0, 5).map((voterId, i) => (
                                        <div
                                            key={voterId + i}
                                            className="inline-block h-4 w-4 rounded-full ring-2 ring-bg-card bg-accent-primary/40"
                                        />
                                    ))}
                                    {voters.length > 5 && (
                                        <div className="inline-block h-4 w-4 rounded-full ring-2 ring-bg-card bg-bg-dark text-[8px] flex items-center justify-center font-bold">
                                            +{voters.length - 5}
                                        </div>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>

                <div className="p-6 bg-bg-dark/50 border-t border-border-dim flex items-center justify-between">
                    <div className="text-xs text-text-secondary italic">
                        {isHost ? "As the Host, you decide when to start." : "Waiting for the Host to confirm selections..."}
                    </div>
                    {isHost && (
                        <button
                            onClick={onConfirm}
                            className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-accent-primary to-accent-secondary text-bg-dark font-black uppercase tracking-widest rounded-lg hover:scale-105 active:scale-95 transition-all shadow-lg shadow-accent-primary/20"
                        >
                            <Check size={18} />
                            Start Sprint
                        </button>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default CategoryVoting;
