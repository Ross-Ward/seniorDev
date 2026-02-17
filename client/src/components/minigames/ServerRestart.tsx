import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Power, Settings, RefreshCw, CheckCircle2, AlertTriangle, Cpu } from 'lucide-react';
import { clsx } from 'clsx';

interface ServerRestartProps {
    onComplete: (success: boolean) => void;
}

const ServerRestart: React.FC<ServerRestartProps> = ({ onComplete }) => {
    const [step, setStep] = useState(0);
    const [progress, setProgress] = useState(0);
    const [isProcessing, setIsProcessing] = useState(false);
    const [status, setStatus] = useState('Standby');

    const steps = [
        { id: 'shutdown', label: 'Shutdown Service', icon: <Power size={20} />, color: 'text-red-400', duration: 1500 },
        { id: 'logs', label: 'Flush System Logs', icon: <Settings size={20} />, color: 'text-amber-400', duration: 2000 },
        { id: 'boot', label: 'Initiate Clean Boot', icon: <RefreshCw size={20} />, color: 'text-blue-400', duration: 2500 }
    ];

    useEffect(() => {
        if (isProcessing) {
            const duration = steps[step].duration;
            const startTime = Date.now();
            const interval = setInterval(() => {
                const elapsed = Date.now() - startTime;
                const newProgress = Math.min(100, (elapsed / duration) * 100);
                setProgress(newProgress);

                if (newProgress >= 100) {
                    clearInterval(interval);
                    setIsProcessing(false);
                    if (step < steps.length - 1) {
                        setStep(step + 1);
                        setProgress(0);
                        setStatus(`Step ${step + 1} Complete`);
                    } else {
                        setStatus('Server Online');
                        setTimeout(() => onComplete(true), 1000);
                    }
                }
            }, 50);
            return () => clearInterval(interval);
        }
    }, [isProcessing, step]);

    const handleAction = () => {
        if (!isProcessing) {
            setIsProcessing(true);
            setStatus(`Processing: ${steps[step].label}...`);
        }
    };

    return (
        <div className="w-full max-w-md bg-bg-dark border border-border-dim rounded-2xl p-8 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                    <div className={clsx(
                        "p-2 rounded-lg bg-bg-hover relative",
                        isProcessing && "animate-pulse"
                    )}>
                        <Cpu className={clsx(isProcessing ? "text-accent-primary" : "text-text-secondary")} />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold uppercase tracking-wider text-text-primary">Server Control Panel</h4>
                        <p className="text-[10px] font-mono text-text-secondary">PROD_NODE_049 // ACTIVE</p>
                    </div>
                </div>
                <div className={clsx(
                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter",
                    step === 0 ? "bg-red-500/10 text-red-500" :
                        step < 2 ? "bg-amber-500/10 text-amber-500" : "bg-green-500/10 text-green-500"
                )}>
                    {status}
                </div>
            </div>

            <div className="space-y-6">
                {steps.map((s, i) => (
                    <div key={s.id} className={clsx(
                        "relative flex items-center gap-4 p-4 rounded-xl border transition-all duration-300",
                        i === step ? "bg-bg-hover border-accent-primary/40 shadow-lg" :
                            i < step ? "bg-accent-primary/5 border-accent-primary/20 opacity-60" : "bg-bg-dark border-border-dim opacity-30"
                    )}>
                        <div className={clsx(
                            "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2",
                            i === step ? "border-accent-primary text-accent-primary" :
                                i < step ? "border-accent-primary bg-accent-primary/20 text-accent-primary" : "border-border-dim text-text-secondary"
                        )}>
                            {i < step ? <CheckCircle2 size={18} /> : s.icon}
                        </div>
                        <div className="flex-1">
                            <div className="text-[10px] font-bold uppercase tracking-widest text-text-secondary mb-1">Step {i + 1}</div>
                            <div className="text-sm font-bold text-text-primary">{s.label}</div>
                            {i === step && (
                                <div className="mt-2 h-1 bg-bg-dark rounded-full overflow-hidden border border-border-dim">
                                    <motion.div
                                        className="h-full bg-accent-primary"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8">
                <button
                    onClick={handleAction}
                    disabled={isProcessing}
                    className={clsx(
                        "w-full py-4 rounded-xl font-bold uppercase tracking-[0.2em] transition-all transform active:scale-95 flex items-center justify-center gap-3",
                        isProcessing
                            ? "bg-bg-hover text-text-secondary cursor-not-allowed border border-border-dim"
                            : "bg-accent-primary text-bg-dark hover:scale-[1.02] shadow-xl shadow-accent-primary/20"
                    )}
                >
                    {isProcessing ? (
                        <>
                            <RefreshCw size={18} className="animate-spin" />
                            Executing...
                        </>
                    ) : (
                        <>
                            {steps[step].icon}
                            {steps[step].label}
                        </>
                    )}
                </button>
            </div>

            {/* Visual Flair */}
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <AlertTriangle size={64} className="rotate-12" />
            </div>
        </div>
    );
};

export default ServerRestart;
