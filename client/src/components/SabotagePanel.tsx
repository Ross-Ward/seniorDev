import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Zap,
    Bug,
    Clock,
    Wifi,
    Eye,
    FileWarning,
    Timer,
    ChevronDown,
    ChevronUp,
    AlertTriangle
} from 'lucide-react';
import { clsx } from 'clsx';

interface Sabotage {
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    subtle: boolean;
    duration: number; // seconds
    cooldown: number; // seconds after sabotage ends
    effect: string;
}

const SABOTAGE_OPTIONS: Sabotage[] = [
    // Obvious sabotages
    {
        id: 'syntax_error',
        name: 'Syntax Error Injection',
        description: 'Inject random syntax errors into the codebase',
        icon: <Bug size={16} />,
        subtle: false,
        duration: 30,
        cooldown: 60,
        effect: 'All code editors show random syntax errors'
    },
    {
        id: 'pipeline_break',
        name: 'CI/CD Pipeline Failure',
        description: 'Break the build pipeline temporarily',
        icon: <AlertTriangle size={16} />,
        subtle: false,
        duration: 45,
        cooldown: 90,
        effect: 'All commits fail validation'
    },
    {
        id: 'network_lag',
        name: 'Network Latency',
        description: 'Cause network delays for all players',
        icon: <Wifi size={16} />,
        subtle: false,
        duration: 20,
        cooldown: 45,
        effect: 'Actions have delayed feedback'
    },

    // Subtle sabotages
    {
        id: 'off_by_one',
        name: 'Off-by-One Bug',
        description: 'Insert subtle loop boundary errors',
        icon: <FileWarning size={16} />,
        subtle: true,
        duration: 0, // Permanent until fixed
        cooldown: 120,
        effect: 'One test will fail silently'
    },
    {
        id: 'typo_variable',
        name: 'Variable Typo',
        description: 'Rename a variable to cause runtime errrors',
        icon: <Eye size={16} />,
        subtle: true,
        duration: 0,
        cooldown: 90,
        effect: 'Code appears correct but fails'
    },
    {
        id: 'timed_bug',
        name: 'Timed Logic Bomb',
        description: 'Bug activates after 60 seconds',
        icon: <Timer size={16} />,
        subtle: true,
        duration: 60,
        cooldown: 180,
        effect: 'Tests pass initially, then fail'
    },
    {
        id: 'wrong_operator',
        name: 'Wrong Operator',
        description: 'Replace == with = or < with <=',
        icon: <Clock size={16} />,
        subtle: true,
        duration: 0,
        cooldown: 90,
        effect: 'Common human typo, hard to spot'
    },
];


interface SabotagePanelProps {
    onSabotage: (type: string, subtle: boolean) => void;
    onApplySabotage: (type: string) => void; // New prop
    sabotageState: {
        remainingUses: number;
        cooldownEnd: number | null;
    };
    disabled?: boolean;
}

const SabotagePanel: React.FC<SabotagePanelProps> = ({
    onSabotage,
    onApplySabotage,
    sabotageState,
    disabled = false
}) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<'obvious' | 'subtle'>('subtle');
    const [cooldownRemaining, setCooldownRemaining] = useState(0);

    // Update cooldown timer
    useEffect(() => {
        if (!sabotageState.cooldownEnd) {
            setCooldownRemaining(0);
            return;
        }

        const updateCooldown = () => {
            const remaining = Math.max(0, Math.ceil((sabotageState.cooldownEnd! - Date.now()) / 1000));
            setCooldownRemaining(remaining);
        };

        updateCooldown();
        const interval = setInterval(updateCooldown, 1000);
        return () => clearInterval(interval);
    }, [sabotageState.cooldownEnd]);

    const isOnCooldown = cooldownRemaining > 0;
    const hasUsesRemaining = sabotageState.remainingUses > 0;
    const canSabotage = !isOnCooldown && hasUsesRemaining && !disabled;

    const obviousSabotages = SABOTAGE_OPTIONS.filter(s => !s.subtle);
    const subtleSabotages = SABOTAGE_OPTIONS.filter(s => s.subtle);
    const currentSabotages = selectedCategory === 'obvious' ? obviousSabotages : subtleSabotages;

    const handleSabotage = (sabotage: Sabotage) => {
        if (canSabotage) {
            if (sabotage.subtle) {
                // For subtle sabotages, we apply it immediately (silent)
                onApplySabotage(sabotage.id);
                onSabotage(sabotage.id, true); // Keep tracking state/cooldown on server
            } else {
                onSabotage(sabotage.id, false);
            }
        }
    };

    return (
        <div className="bg-bg-card border border-accent-danger/30 rounded-xl overflow-hidden">
            {/* Header */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full px-3 py-2 flex items-center justify-between hover:bg-accent-danger/5 transition-colors"
            >
                <div className="flex items-center gap-2">
                    <Zap size={14} className="text-accent-danger" />
                    <h3 className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-accent-danger">
                        Sabotage Console
                    </h3>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-text-secondary">
                        {sabotageState.remainingUses} uses left
                    </span>
                    {isExpanded ? (
                        <ChevronUp size={14} className="text-text-secondary" />
                    ) : (
                        <ChevronDown size={14} className="text-text-secondary" />
                    )}
                </div>
            </button>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                    >
                        {/* Category Toggle */}
                        <div className="px-3 py-2 flex gap-2 border-b border-border-dim/50">
                            <button
                                onClick={() => setSelectedCategory('subtle')}
                                className={clsx(
                                    "flex-1 text-[10px] py-1.5 rounded-lg transition-colors font-medium",
                                    selectedCategory === 'subtle'
                                        ? "bg-accent-secondary/20 text-accent-secondary border border-accent-secondary/30"
                                        : "bg-bg-dark/50 text-text-secondary hover:text-text-primary"
                                )}
                            >
                                🥷 Subtle
                            </button>
                            <button
                                onClick={() => setSelectedCategory('obvious')}
                                className={clsx(
                                    "flex-1 text-[10px] py-1.5 rounded-lg transition-colors font-medium",
                                    selectedCategory === 'obvious'
                                        ? "bg-accent-danger/20 text-accent-danger border border-accent-danger/30"
                                        : "bg-bg-dark/50 text-text-secondary hover:text-text-primary"
                                )}
                            >
                                💥 Obvious
                            </button>
                        </div>

                        {/* Status */}
                        {(isOnCooldown || !hasUsesRemaining) && (
                            <div className="px-3 py-2 bg-bg-dark/50 border-b border-border-dim/50">
                                {isOnCooldown && (
                                    <div className="flex items-center gap-2 text-yellow-500">
                                        <Clock size={12} className="animate-pulse" />
                                        <span className="text-[10px] font-mono">
                                            Cooldown: {cooldownRemaining}s
                                        </span>
                                    </div>
                                )}
                                {!hasUsesRemaining && (
                                    <div className="text-[10px] text-accent-danger">
                                        No sabotages remaining this round
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Sabotage Options */}
                        <div className="p-2 space-y-1 max-h-48 overflow-y-auto terminal-scroll">
                            {currentSabotages.map((sabotage) => (
                                <button
                                    key={sabotage.id}
                                    onClick={() => handleSabotage(sabotage)}
                                    disabled={!canSabotage}
                                    className={clsx(
                                        "w-full text-left p-2 rounded-lg border transition-all group",
                                        canSabotage
                                            ? "hover:bg-accent-danger/10 border-border-dim hover:border-accent-danger/30 cursor-pointer"
                                            : "opacity-50 cursor-not-allowed border-transparent"
                                    )}
                                >
                                    <div className="flex items-start gap-2">
                                        <div className={clsx(
                                            "mt-0.5 p-1 rounded",
                                            sabotage.subtle ? "bg-accent-secondary/20 text-accent-secondary" : "bg-accent-danger/20 text-accent-danger"
                                        )}>
                                            {sabotage.icon}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-medium text-text-primary">
                                                    {sabotage.name}
                                                </span>
                                                {sabotage.subtle && (
                                                    <span className="text-[8px] bg-accent-secondary/20 text-accent-secondary px-1 py-0.5 rounded uppercase font-bold">
                                                        Stealth
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-[10px] text-text-secondary mt-0.5 line-clamp-1">
                                                {sabotage.description}
                                            </p>
                                            <div className="flex items-center gap-3 mt-1 text-[9px] text-text-secondary/70">
                                                {sabotage.duration > 0 && (
                                                    <span>⏱️ {sabotage.duration}s</span>
                                                )}
                                                {sabotage.duration === 0 && (
                                                    <span>♾️ Permanent</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>

                        {/* Tips */}
                        <div className="px-3 py-2 bg-bg-dark/30 border-t border-border-dim/50">
                            <p className="text-[9px] text-text-secondary italic">
                                {selectedCategory === 'subtle'
                                    ? "💡 Subtle sabotages look like real bugs - harder to detect!"
                                    : "⚠️ Obvious sabotages are powerful but expose you as impostor"
                                }
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mini Status Bar (when collapsed) */}
            {!isExpanded && (
                <div className="px-3 py-1.5 border-t border-accent-danger/10 flex items-center gap-3">
                    {isOnCooldown ? (
                        <span className="text-[10px] text-yellow-500 font-mono">
                            ⏳ {cooldownRemaining}s
                        </span>
                    ) : canSabotage ? (
                        <span className="text-[10px] text-accent-primary">
                            ✓ Ready
                        </span>
                    ) : (
                        <span className="text-[10px] text-accent-danger">
                            ✗ No uses left
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};

export default SabotagePanel;
