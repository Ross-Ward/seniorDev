import React, { useState, useEffect } from 'react';
import { AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';

interface EmergencyButtonProps {
    onCallEmergency: () => void;
    cooldownEnd: number | null;
    disabled: boolean;
    cooldownDuration: number;
}

const EmergencyButton: React.FC<EmergencyButtonProps> = ({
    onCallEmergency,
    cooldownEnd,
    disabled,
    cooldownDuration,
}) => {
    const [cooldownRemaining, setCooldownRemaining] = useState(0);

    useEffect(() => {
        if (!cooldownEnd) {
            setCooldownRemaining(0);
            return;
        }

        const updateCooldown = () => {
            const remaining = Math.max(0, Math.ceil((cooldownEnd - Date.now()) / 1000));
            setCooldownRemaining(remaining);
        };

        updateCooldown();
        const interval = setInterval(updateCooldown, 100);

        return () => clearInterval(interval);
    }, [cooldownEnd]);

    const isOnCooldown = cooldownRemaining > 0;
    const isDisabled = disabled || isOnCooldown;
    const cooldownProgress = isOnCooldown ? (cooldownRemaining / cooldownDuration) * 100 : 0;

    return (
        <motion.button
            onClick={() => !isDisabled && onCallEmergency()}
            disabled={isDisabled}
            whileHover={!isDisabled ? { scale: 1.05 } : {}}
            whileTap={!isDisabled ? { scale: 0.95 } : {}}
            className={clsx(
                "relative w-full py-3 rounded-lg font-bold text-sm uppercase tracking-wider transition-all overflow-hidden",
                "flex items-center justify-center gap-2",
                isDisabled
                    ? "bg-bg-dark border border-border-dim text-text-secondary cursor-not-allowed"
                    : "bg-gradient-to-r from-accent-danger to-red-600 text-white shadow-lg shadow-accent-danger/30 hover:shadow-accent-danger/50"
            )}
        >
            {/* Cooldown overlay */}
            {isOnCooldown && (
                <div
                    className="absolute inset-0 bg-bg-dark/80 transition-all"
                    style={{ width: `${cooldownProgress}%` }}
                />
            )}

            <span className="relative z-10 flex items-center gap-2">
                <AlertCircle size={16} className={isOnCooldown ? "animate-spin" : "animate-pulse"} />
                {isOnCooldown ? (
                    <>Emergency ({cooldownRemaining}s)</>
                ) : (
                    <>Call Emergency Meeting</>
                )}
            </span>
        </motion.button>
    );
};

export default EmergencyButton;
