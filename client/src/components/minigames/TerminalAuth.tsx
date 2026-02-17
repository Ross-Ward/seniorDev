import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Terminal, ChevronRight, Lock, Unlock } from 'lucide-react';
import { clsx } from 'clsx';

interface TerminalAuthProps {
    onComplete: (success: boolean) => void;
}

const TerminalAuth: React.FC<TerminalAuthProps> = ({ onComplete }) => {
    const [lines, setLines] = useState<string[]>([]);
    const [input, setInput] = useState('');
    const [step, setStep] = useState(0);
    const [isThinking, setIsThinking] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const steps = [
        {
            instruction: "Enter security override code: 'SUDO_ALTAIR_99'",
            expected: "SUDO_ALTAIR_99",
            response: "Overriding system protocols... Success."
        },
        {
            instruction: "Confirm script execution: 'pwsh ./reboot.ps1'",
            expected: "pwsh ./reboot.ps1",
            response: "Script started. Checking dependencies... Done."
        }
    ];

    const addLine = (text: string, type: 'input' | 'system' | 'error' = 'system') => {
        setLines(prev => [...prev, `${type === 'input' ? '> ' : ''}${text}`]);
    };

    useEffect(() => {
        addLine("SECURE TERMINAL INITIALIZED", 'system');
        addLine("ACCESS LEVEL: LEVEL 4 ENGINEER", 'system');
        addLine("---", 'system');
        addLine(steps[0].instruction, 'system');
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isThinking || isSuccess || !input.trim()) return;

        const currentInput = input.trim();
        addLine(currentInput, 'input');
        setInput('');
        setIsThinking(true);

        setTimeout(() => {
            if (currentInput === steps[step].expected) {
                addLine(steps[step].response, 'system');
                if (step < steps.length - 1) {
                    setStep(step + 1);
                    addLine(steps[step + 1].instruction, 'system');
                } else {
                    setIsSuccess(true);
                    addLine("AUTHENTICATION SEQUENCE COMPLETE", 'system');
                    setTimeout(() => onComplete(true), 1500);
                }
            } else {
                addLine("INVALID INPUT. ACCESS DENIED.", 'error');
                addLine(steps[step].instruction, 'system');
            }
            setIsThinking(false);
        }, 800);
    };

    return (
        <div className="w-full max-w-xl bg-black border border-border-dim rounded-xl overflow-hidden shadow-2xl font-mono text-sm flex flex-col h-[400px]">
            {/* Terminal Top Bar */}
            <div className="px-4 py-2 bg-[#333] border-b border-border-dim flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Terminal size={14} className="text-gray-400" />
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">PowerShell Core v7.3</span>
                </div>
                <div className="flex gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-red-500/50" />
                    <div className="w-2 h-2 rounded-full bg-amber-500/50" />
                    <div className="w-2 h-2 rounded-full bg-green-500/50" />
                </div>
            </div>

            {/* Terminal Body */}
            <div className="flex-1 p-6 overflow-y-auto terminal-scroll bg-[#0c0c0c]">
                <div className="space-y-1">
                    {lines.map((line, i) => (
                        <div key={i} className={clsx(
                            "leading-relaxed",
                            line.startsWith('> ') ? "text-white" :
                                line.includes('INVALID') ? "text-red-500" : "text-green-500 opacity-80"
                        )}>
                            {line}
                        </div>
                    ))}
                    {isThinking && (
                        <motion.div
                            animate={{ opacity: [1, 0, 1] }}
                            transition={{ repeat: Infinity, duration: 1 }}
                            className="text-green-500"
                        >
                            _
                        </motion.div>
                    )}
                </div>
            </div>

            {/* Input Area */}
            <form onSubmit={handleSubmit} className="p-4 bg-[#1a1a1a] border-t border-border-dim flex items-center gap-3">
                <ChevronRight size={18} className="text-green-500" />
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={isThinking || isSuccess}
                    autoFocus
                    spellCheck={false}
                    autoComplete="off"
                    placeholder="Type command here..."
                    className="flex-1 bg-transparent border-none outline-none text-white placeholder:text-gray-600 font-mono"
                />
                <div className="flex items-center gap-2">
                    {isSuccess ? (
                        <Unlock size={16} className="text-green-500" />
                    ) : (
                        <Lock size={16} className="text-gray-500" />
                    )}
                    <span className="text-[10px] font-bold text-gray-500 uppercase">{isSuccess ? "Unlocked" : "Locked"}</span>
                </div>
            </form>
        </div>
    );
};

export default TerminalAuth;
