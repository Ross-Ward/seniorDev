import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileJson, AlertCircle, CheckCircle2 } from 'lucide-react';
import { clsx } from 'clsx';

interface JsonFixProps {
    data: {
        json: string;
        errorLine: number;
        errorType: string;
    };
    onComplete: (success: boolean) => void;
}

const JsonFix: React.FC<JsonFixProps> = ({ data, onComplete }) => {
    const [isFixed, setIsFixed] = useState(false);
    const lines = data.json.split('\n');

    const handleLineClick = (index: number) => {
        if (index + 1 === data.errorLine) {
            setIsFixed(true);
            setTimeout(() => onComplete(true), 1500);
        } else {
            // Shake effect or feedback?
        }
    };

    return (
        <div className="w-full max-w-2xl bg-[#0d1117] border border-border-dim rounded-2xl overflow-hidden shadow-2xl font-mono text-sm">
            {/* Window Header */}
            <div className="px-4 py-2 bg-[#161b22] border-b border-border-dim flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <FileJson size={14} className="text-accent-secondary" />
                    <span className="text-[10px] text-text-secondary uppercase font-bold tracking-widest">config.production.json</span>
                </div>
                <div className="flex gap-1.5 text-accent-danger animate-pulse">
                    <AlertCircle size={12} />
                    <span className="text-[10px] font-bold">SYNTAX ERROR DETECTED</span>
                </div>
            </div>

            <div className="p-6 relative bg-bg-dark/20">
                <div className="flex flex-col">
                    {lines.map((line, i) => (
                        <button
                            key={i}
                            onClick={() => !isFixed && handleLineClick(i)}
                            className={clsx(
                                "group flex items-start text-left w-full hover:bg-white/5 transition-colors py-0.5 relative",
                                !isFixed && i + 1 === data.errorLine && "cursor-pointer"
                            )}
                        >
                            <span className="w-8 flex-shrink-0 text-right pr-4 text-text-secondary opacity-30 select-none">
                                {i + 1}
                            </span>
                            <span className={clsx(
                                "flex-1 whitespace-pre leading-relaxed",
                                isFixed && i + 1 === data.errorLine ? "text-green-400" : "text-[#e6edf3]"
                            )}>
                                {isFixed && i + 1 === data.errorLine
                                    ? line.replace('3000', '3000,')
                                    : line}

                                {!isFixed && i + 1 === data.errorLine && (
                                    <motion.span
                                        animate={{ opacity: [1, 0, 1] }}
                                        transition={{ repeat: Infinity, duration: 0.8 }}
                                        className="ml-1 bg-red-500/30 border border-red-500/50 rounded px-1 text-[10px] text-red-500"
                                    >
                                        ✗
                                    </motion.span>
                                )}
                            </span>

                            {/* Hover info */}
                            {!isFixed && (
                                <div className="absolute right-4 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 pointer-events-none">
                                    <span className="text-[8px] uppercase bg-bg-hover px-1.5 py-0.5 rounded border border-border-dim text-text-secondary">
                                        Click to investigate
                                    </span>
                                </div>
                            )}
                        </button>
                    ))}
                </div>

                <AnimatePresence>
                    {isFixed && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="absolute inset-0 bg-green-500/10 flex items-center justify-center pointer-events-none border border-green-500/30 rounded-xl m-4"
                        >
                            <div className="bg-bg-dark p-4 rounded-xl shadow-2xl border border-green-500/50 flex flex-col items-center">
                                <CheckCircle2 className="text-green-500 mb-2" size={32} />
                                <span className="text-sm font-bold text-white uppercase tracking-widest">Syntax Validated</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="bg-[#161b22] px-6 py-3 border-t border-border-dim">
                <p className="text-[10px] text-text-secondary italic">
                    Hint: Inspect the formatting on line {data.errorLine}. Does it match the key-value pair standard?
                </p>
            </div>
        </div>
    );
};

export default JsonFix;
