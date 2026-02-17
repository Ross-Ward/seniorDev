import React from 'react';
import { motion } from 'framer-motion';
import {
    Bug,
    Eye,
    Wrench,
    Crown,
    AlertTriangle,
    CheckCircle2
} from 'lucide-react';
import { clsx } from 'clsx';

type Role = 'engineer' | 'impostor' | 'sprint_leader' | 'debugger' | 'reviewer' | null;

interface RoleInfo {
    name: string;
    description: string;
    icon: React.ReactNode;
    color: string;
    bgColor: string;
    borderColor: string;
    abilities: string[];
    team: 'crew' | 'impostor';
}

export const ROLE_INFO: Record<string, RoleInfo> = {
    engineer: {
        name: 'Engineer',
        description: 'Complete tasks to help the team succeed',
        icon: <Wrench size={24} />,
        color: 'text-accent-primary',
        bgColor: 'bg-accent-primary/10',
        borderColor: 'border-accent-primary/30',
        abilities: [
            'Complete programming tasks',
            'Call emergency meetings',
            'Vote in meetings'
        ],
        team: 'crew'
    },
    impostor: {
        name: 'Impostor',
        description: 'Sabotage the codebase without being detected',
        icon: <AlertTriangle size={24} />,
        color: 'text-accent-danger',
        bgColor: 'bg-accent-danger/10',
        borderColor: 'border-accent-danger/30',
        abilities: [
            'Trigger sabotages (obvious or subtle)',
            'Fake task completion',
            'Blend in with engineers'
        ],
        team: 'impostor'
    },
    sprint_leader: {
        name: 'Sprint Leader',
        description: 'Lead the team and track progress',
        icon: <Crown size={24} />,
        color: 'text-yellow-400',
        bgColor: 'bg-yellow-400/10',
        borderColor: 'border-yellow-400/30',
        abilities: [
            'See overall sprint progress',
            'Priority voting (1.5x weight)',
            'Call instant meetings (no cooldown)'
        ],
        team: 'crew'
    },
    debugger: {
        name: 'Debugger',
        description: 'Investigate and fix suspicious code',
        icon: <Bug size={24} />,
        color: 'text-purple-400',
        bgColor: 'bg-purple-400/10',
        borderColor: 'border-purple-400/30',
        abilities: [
            'See edit history on hover',
            'Detect subtle sabotages faster',
            'Mark code as suspicious'
        ],
        team: 'crew'
    },
    reviewer: {
        name: 'Reviewer',
        description: 'Verify code quality and spot mistakes',
        icon: <Eye size={24} />,
        color: 'text-cyan-400',
        bgColor: 'bg-cyan-400/10',
        borderColor: 'border-cyan-400/30',
        abilities: [
            'See who edited each line',
            'Review completed tasks for bugs',
            'Validate task submissions'
        ],
        team: 'crew'
    }
};

interface RoleCardProps {
    role: Role;
    showAbilities?: boolean;
    compact?: boolean;
}

export const RoleCard: React.FC<RoleCardProps> = ({ role, showAbilities = true, compact = false }) => {
    if (!role) return null;

    const info = ROLE_INFO[role];
    if (!info) return null;

    if (compact) {
        return (
            <div className={clsx(
                "flex items-center gap-2 px-2 py-1 rounded-lg border",
                info.bgColor,
                info.borderColor
            )}>
                <span className={info.color}>{info.icon}</span>
                <span className={clsx("text-xs font-bold uppercase tracking-wider", info.color)}>
                    {info.name}
                </span>
            </div>
        );
    }

    return (
        <div className={clsx(
            "p-4 rounded-xl border",
            info.bgColor,
            info.borderColor
        )}>
            <div className="flex items-center gap-3 mb-3">
                <div className={clsx("p-2 rounded-lg", info.bgColor, info.color)}>
                    {info.icon}
                </div>
                <div>
                    <h3 className={clsx("font-bold uppercase tracking-wider", info.color)}>
                        {info.name}
                    </h3>
                    <p className="text-xs text-text-secondary">{info.description}</p>
                </div>
            </div>

            {showAbilities && (
                <div className="space-y-1.5">
                    <h4 className="text-[10px] uppercase tracking-widest text-text-secondary font-bold">
                        Abilities
                    </h4>
                    {info.abilities.map((ability, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-text-primary/80">
                            <CheckCircle2 size={12} className={info.color} />
                            {ability}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

interface RoleRevealOverlayProps {
    role: Role;
    isVisible: boolean;
    teammates?: { name: string; role: Role }[];
}

export const RoleRevealOverlay: React.FC<RoleRevealOverlayProps> = ({
    role,
    isVisible,
    teammates = []
}) => {
    if (!isVisible || !role) return null;

    const info = ROLE_INFO[role];
    if (!info) return null;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg-dark/95 backdrop-blur-xl pointer-events-none"
        >
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-center"
            >
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
                    className={clsx(
                        "w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6",
                        info.bgColor,
                        "border-2",
                        info.borderColor
                    )}
                >
                    <span className={clsx("scale-150", info.color)}>{info.icon}</span>
                </motion.div>

                <h1 className={clsx(
                    "text-5xl font-black italic tracking-tighter mb-2",
                    info.color
                )}>
                    {info.name.toUpperCase()}
                </h1>

                <p className="text-text-secondary text-lg mb-6">
                    {info.description}
                </p>

                <div className="flex flex-wrap justify-center gap-3 mb-6">
                    {info.abilities.map((ability, i) => (
                        <motion.span
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 + i * 0.1 }}
                            className={clsx(
                                "text-xs px-3 py-1 rounded-full",
                                info.bgColor,
                                info.borderColor,
                                "border"
                            )}
                        >
                            {ability}
                        </motion.span>
                    ))}
                </div>

                {role === 'impostor' && teammates.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 }}
                        className="mt-4"
                    >
                        <p className="text-xs text-text-secondary mb-2">Your fellow impostors:</p>
                        <div className="flex justify-center gap-2">
                            {teammates.map((t, i) => (
                                <span key={i} className="text-accent-danger font-bold">
                                    {t.name}
                                </span>
                            ))}
                        </div>
                    </motion.div>
                )}
            </motion.div>
        </motion.div>
    );
};

interface RoleAbilitiesBarProps {
    role: Role;
    onUseAbility: (ability: string) => void;
}

export const RoleAbilitiesBar: React.FC<RoleAbilitiesBarProps> = ({
    role,
    onUseAbility
}) => {
    if (!role || role === 'engineer' || role === 'impostor') return null;

    const info = ROLE_INFO[role];
    if (!info) return null;

    const getAbilityButton = () => {
        switch (role) {
            case 'sprint_leader':
                return (
                    <button
                        onClick={() => onUseAbility('instant_meeting')}
                        className={clsx(
                            "flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-colors",
                            "bg-yellow-400/10 text-yellow-400 border border-yellow-400/30",
                            "hover:bg-yellow-400/20"
                        )}
                    >
                        <Crown size={14} />
                        Instant Meeting
                    </button>
                );
            case 'debugger':
                return (
                    <button
                        onClick={() => onUseAbility('investigate')}
                        className={clsx(
                            "flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-colors",
                            "bg-purple-400/10 text-purple-400 border border-purple-400/30",
                            "hover:bg-purple-400/20"
                        )}
                    >
                        <Bug size={14} />
                        Investigate Code
                    </button>
                );
            case 'reviewer':
                return (
                    <button
                        onClick={() => onUseAbility('review')}
                        className={clsx(
                            "flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-colors",
                            "bg-cyan-400/10 text-cyan-400 border border-cyan-400/30",
                            "hover:bg-cyan-400/20"
                        )}
                    >
                        <Eye size={14} />
                        Review Changes
                    </button>
                );
            default:
                return null;
        }
    };

    return (
        <div className={clsx(
            "flex items-center gap-3 px-3 py-2 rounded-lg border",
            info.bgColor,
            info.borderColor
        )}>
            <div className={clsx("flex items-center gap-2", info.color)}>
                {info.icon}
                <span className="text-[10px] font-bold uppercase tracking-wider">
                    {info.name}
                </span>
            </div>
            <div className="h-4 w-px bg-border-dim" />
            {getAbilityButton()}
        </div>
    );
};

export default { RoleCard, RoleRevealOverlay, RoleAbilitiesBar, ROLE_INFO };
