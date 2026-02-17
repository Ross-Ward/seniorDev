import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Power, FileJson, Database, ShieldCheck, Terminal } from 'lucide-react';
import ServerRestart from './minigames/ServerRestart';
import JsonFix from './minigames/JsonFix';
import SqlBuild from './minigames/SqlBuild';
import TerminalAuth from './minigames/TerminalAuth';

interface MinigameRunnerProps {
    task: any;
    onComplete: (success: boolean) => void;
}

const MinigameRunner: React.FC<MinigameRunnerProps> = ({ task, onComplete }) => {
    const renderMinigame = () => {
        switch (task.minigameType) {
            case 'server_restart':
                return <ServerRestart onComplete={onComplete} />;
            case 'json_fix':
                return <JsonFix data={task.minigameData} onComplete={onComplete} />;
            case 'sql_build':
                return <SqlBuild data={task.minigameData} onComplete={onComplete} />;
            case 'terminal_auth':
                return <TerminalAuth onComplete={onComplete} />;
            default:
                return (
                    <div className="flex flex-col items-center justify-center p-12 text-center opacity-50">
                        <Terminal size={48} className="mb-4" />
                        <h3 className="text-xl font-bold uppercase tracking-widest">Unsupported Minigame</h3>
                        <p className="text-sm">This interactive task is still being developed.</p>
                    </div>
                );
        }
    };

    const getIcon = () => {
        switch (task.minigameType) {
            case 'server_restart': return <Power className="text-accent-danger" />;
            case 'json_fix': return <FileJson className="text-accent-secondary" />;
            case 'sql_build': return <Database className="text-accent-primary" />;
            default: return <ShieldCheck />;
        }
    };

    return (
        <div className="flex-1 flex flex-col glass-panel rounded-xl overflow-hidden border border-border-dim shadow-2xl">
            {/* Header */}
            <div className="px-6 py-4 border-b border-border-dim bg-bg-card/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-bg-dark rounded-lg border border-border-dim">
                        {getIcon()}
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider">{task.title}</h3>
                        <p className="text-[10px] text-text-secondary italic">{task.category.toUpperCase()} • {task.difficulty.toUpperCase()}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-text-secondary bg-bg-dark px-2 py-1 rounded border border-border-dim">
                        INTERACTIVE TASK
                    </span>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 bg-bg-dark/40 relative overflow-hidden flex items-center justify-center p-8">
                {/* Background Grid Pattern */}
                <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={task.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                        className="w-full h-full flex items-center justify-center"
                    >
                        {renderMinigame()}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Footer Summary */}
            <div className="p-4 bg-bg-card/80 border-t border-border-dim">
                <p className="text-xs text-text-secondary leading-relaxed">
                    {task.description}
                </p>
            </div>
        </div>
    );
};

export default MinigameRunner;
