import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Database, CheckCircle2, XCircle, Search } from 'lucide-react';
import { clsx } from 'clsx';

interface SqlBuildProps {
    data: {
        target: string;
        options: string[];
    };
    onComplete: (success: boolean) => void;
}

const SqlBuild: React.FC<SqlBuildProps> = ({ data, onComplete }) => {
    const [selectedTokens, setSelectedTokens] = useState<string[]>([]);
    const [result, setResult] = useState<'none' | 'success' | 'fail'>('none');

    const handleTokenClick = (token: string) => {
        if (result !== 'none') return;
        setSelectedTokens([...selectedTokens, token]);
    };

    const removeToken = (index: number) => {
        if (result !== 'none') return;
        const newTokens = [...selectedTokens];
        newTokens.splice(index, 1);
        setSelectedTokens(newTokens);
    };

    const validateQuery = () => {
        const query = selectedTokens.join(' ');
        if (query === data.target) {
            setResult('success');
            setTimeout(() => onComplete(true), 2000);
        } else {
            setResult('fail');
            setTimeout(() => {
                setResult('none');
                setSelectedTokens([]);
            }, 1000);
        }
    };

    return (
        <div className="w-full max-w-xl bg-bg-dark border border-border-dim rounded-2xl p-8 shadow-2xl overflow-hidden relative">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-accent-primary/10 rounded-lg border border-accent-primary/20">
                    <Database className="text-accent-primary" size={24} />
                </div>
                <div>
                    <h4 className="text-sm font-bold uppercase tracking-widest text-text-primary">Query Builder</h4>
                    <p className="text-[10px] text-text-secondary">CONSTRUCT_DATA_REQUEST // READ_ONLY</p>
                </div>
            </div>

            <div className="space-y-8">
                {/* Target Area */}
                <div className="bg-bg-card border-2 border-dashed border-border-dim rounded-xl p-6 min-h-[100px] flex flex-wrap gap-2 items-center justify-center relative">
                    {selectedTokens.length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                            <span className="text-xs uppercase font-bold tracking-[0.3em]">Construct Query Here</span>
                        </div>
                    )}

                    {selectedTokens.map((token, i) => (
                        <motion.button
                            layoutId={token + i}
                            key={i}
                            onClick={() => removeToken(i)}
                            className="bg-accent-primary text-bg-dark px-3 py-1.5 rounded-lg font-mono text-sm font-black shadow-lg hover:scale-105 active:scale-95 transition-transform"
                        >
                            {token}
                        </motion.button>
                    ))}

                    {result === 'success' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-green-500/10 border border-green-500 rounded-xl flex items-center justify-center backdrop-blur-[2px]">
                            <CheckCircle2 className="text-green-500 mr-2" />
                            <span className="text-green-500 font-bold uppercase tracking-widest">Query Validated</span>
                        </motion.div>
                    )}
                    {result === 'fail' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-red-500/10 border border-red-500 rounded-xl flex items-center justify-center backdrop-blur-[2px]">
                            <XCircle className="text-red-500 mr-2" />
                            <span className="text-red-500 font-bold uppercase tracking-widest">Syntax Error</span>
                        </motion.div>
                    )}
                </div>

                {/* Tokens Bank */}
                <div className="space-y-3">
                    <p className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.2em] mb-2">Available Tokens</p>
                    <div className="flex flex-wrap gap-2">
                        {data.options.map((token, i) => (
                            <button
                                key={i}
                                onClick={() => handleTokenClick(token)}
                                disabled={result !== 'none'}
                                className="bg-bg-hover border border-border-dim hover:border-accent-primary/50 text-text-primary px-3 py-1.5 rounded-lg font-mono text-xs transition-all hover:scale-110 active:scale-90"
                            >
                                {token}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="pt-4">
                    <button
                        onClick={validateQuery}
                        disabled={selectedTokens.length === 0 || result !== 'none'}
                        className={clsx(
                            "w-full py-4 rounded-xl font-bold uppercase tracking-[0.2em] transition-all transform active:scale-95 flex items-center justify-center gap-3 shadow-2xl shadow-accent-primary/10",
                            selectedTokens.length === 0 || result !== 'none'
                                ? "bg-bg-hover text-text-secondary cursor-not-allowed border border-border-dim"
                                : "bg-gradient-to-r from-accent-primary to-accent-secondary text-bg-dark hover:scale-[1.02]"
                        )}
                    >
                        <Search size={18} />
                        Execute Query
                    </button>
                </div>
            </div>

            {/* Hint */}
            <div className="mt-8 text-center">
                <p className="text-[10px] text-text-secondary italic">
                    Hint: Build the query to select names from the users table where ID is 10.
                </p>
            </div>
        </div>
    );
};

export default SqlBuild;
