import React, { useEffect, useRef } from 'react';
import { Terminal as TerminalIcon, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';

interface TerminalProps {
    logs: { type: 'info' | 'error' | 'success' | 'warn'; message: string; timestamp: Date }[];
}

const Terminal: React.FC<TerminalProps> = ({ logs }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    return (
        <div className="flex flex-col h-full bg-bg-dark border border-border-dim rounded-lg overflow-hidden font-mono text-sm shadow-2xl">
            <div className="flex items-center gap-2 px-3 py-2 bg-bg-card border-b border-border-dim">
                <TerminalIcon size={14} className="text-accent-secondary" />
                <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Debug Terminal</span>
            </div>
            <div
                ref={scrollRef}
                className="flex-1 p-4 overflow-y-auto terminal-scroll space-y-1"
            >
                {logs.map((log, i) => (
                    <div key={i} className="flex gap-2">
                        <span className="text-text-secondary shrink-0">[{log.timestamp.toLocaleTimeString([], { hour12: false })}]</span>
                        <span className={clsx(
                            'break-all',
                            log.type === 'error' && 'text-accent-danger',
                            log.type === 'success' && 'text-accent-primary',
                            log.type === 'warn' && 'text-yellow-500',
                            log.type === 'info' && 'text-text-primary'
                        )}>
                            <ChevronRight size={14} className="inline mr-1 opacity-50" />
                            {log.message}
                        </span>
                    </div>
                ))}
                {logs.length === 0 && (
                    <div className="text-text-secondary italic opacity-50">Waiting for process output...</div>
                )}
            </div>
        </div>
    );
};

export default Terminal;
