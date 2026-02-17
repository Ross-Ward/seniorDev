import React, { useRef, useState } from 'react';
import { Play, Code2, Save, Eye } from 'lucide-react';

interface Player {
    id: string;
    name: string;
    color: string;
    currentLine: number | null;
    currentColumn: number | null;
}

interface CodeEditorProps {
    code: string;
    onChange: (code: string) => void;
    onRunTests: () => void;
    onCommit: () => void;
    onCursorChange?: (line: number, column: number) => void;
    language: string;
    otherPlayers?: Player[];
    isImpostor?: boolean;
    onRevealSolution?: () => void;
    solutionRevealed?: boolean;
    solution?: string;
    readOnly?: boolean;
}

const CodeEditor: React.FC<CodeEditorProps> = ({
    code,
    onChange,
    onRunTests,
    onCommit,
    onCursorChange,
    language,
    otherPlayers = [],
    isImpostor = false,
    onRevealSolution,
    solutionRevealed = false,
    solution = "",
    readOnly = false,
}) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [scrollTop, setScrollTop] = useState(0);

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        onChange(e.target.value);
        updateCursor(e.target);
    };

    const handleKeyUp = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        updateCursor(e.currentTarget);
    };

    const handleClick = (e: React.MouseEvent<HTMLTextAreaElement>) => {
        updateCursor(e.currentTarget);
    };

    const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
        setScrollTop(e.currentTarget.scrollTop);
    };

    const updateCursor = (el: HTMLTextAreaElement) => {
        const textBeforeCursor = el.value.substring(0, el.selectionStart);
        const lines = textBeforeCursor.split('\n');
        const lineNumber = lines.length;
        const columnNumber = lines[lines.length - 1]?.length || 0;
        onCursorChange?.(lineNumber, columnNumber);
    };

    // Approximate char width for mono font at 14px (font-sm)
    // Most mono fonts are roughly 0.6em wide, but we can be more precise or just use 8.4px (approx)
    const CHAR_WIDTH = 8.43;
    const LINE_HEIGHT = 24;

    return (
        <div className="flex flex-col h-full bg-[#1e1e1e] border border-border-dim rounded-lg overflow-hidden shadow-2xl relative">
            <div className="flex items-center justify-between px-4 py-2 bg-[#252526] border-b border-border-dim">
                <div className="flex items-center gap-3">
                    <Code2 size={16} className="text-accent-secondary" />
                    <span className="text-xs font-mono text-text-secondary">main.py</span>
                    <span className="text-[10px] bg-bg-dark px-2 py-0.5 rounded text-text-secondary uppercase">{language}</span>
                </div>
                <div className="flex items-center gap-2">
                    {isImpostor && onRevealSolution && (
                        <button
                            onClick={onRevealSolution}
                            className="flex items-center gap-1.5 px-3 py-1 bg-accent-danger/10 hover:bg-accent-danger/20 text-accent-danger text-xs font-semibold rounded transition-colors mr-4 border border-accent-danger/30"
                            title="Reveal solution (Limited uses)"
                        >
                            <Eye size={12} />
                            Peek Solution
                        </button>
                    )}
                    <button
                        onClick={onRunTests}
                        className="flex items-center gap-1.5 px-3 py-1 bg-bg-hover hover:bg-border-dim text-accent-primary text-xs font-semibold rounded transition-colors"
                    >
                        <Play size={12} fill="currentColor" />
                        Run Tests
                    </button>
                    <button
                        onClick={onCommit}
                        className="flex items-center gap-1.5 px-3 py-1 bg-accent-primary hover:bg-accent-primary/80 text-bg-dark text-xs font-bold rounded transition-colors"
                    >
                        <Save size={12} />
                        Commit
                    </button>
                </div>
            </div>

            <div className="flex-1 relative font-mono text-sm group overflow-hidden">
                {/* Line Numbers Overlay (Persistent) */}
                <div
                    className="absolute left-0 top-0 bottom-0 w-12 bg-[#1e1e1e] border-r border-[#333] flex flex-col items-center pt-4 text-[#858585] select-none z-10"
                    style={{ transform: `translateY(${-scrollTop}px)` }}
                >
                    {Array.from({ length: 200 }).map((_, i) => (
                        <div key={i} className="leading-6 h-6">{i + 1}</div>
                    ))}
                </div>

                {/* Scrollable Container for Cursor Overlays */}
                <div
                    className="absolute inset-0 left-12 p-4 pointer-events-none transition-all duration-75"
                    style={{ transform: `translateY(${-scrollTop}px)` }}
                >
                    {otherPlayers.map((player) => {
                        if (player.currentLine === null || player.currentColumn === null) return null;

                        const top = (player.currentLine - 1) * LINE_HEIGHT;
                        const left = player.currentColumn * CHAR_WIDTH;

                        return (
                            <div
                                key={player.id}
                                className="absolute w-[2px] h-6 transition-all duration-200 pointer-events-none z-20"
                                style={{
                                    top: `${top}px`,
                                    left: `${left}px`,
                                    backgroundColor: player.color,
                                    boxShadow: `0 0 8px ${player.color}`,
                                }}
                            >
                                {/* Subtle highlight bar behind the line if needed, but keeping it minimal as requested */}
                                <div
                                    className="absolute -left-1 -top-1 w-3 h-8 opacity-20"
                                    style={{ backgroundColor: player.color, borderRadius: '2px' }}
                                />
                            </div>
                        );
                    })}
                </div>

                <textarea
                    ref={textareaRef}
                    value={solutionRevealed ? solution : code}
                    onChange={handleInput}
                    onKeyUp={handleKeyUp}
                    onClick={handleClick}
                    onScroll={handleScroll}
                    readOnly={solutionRevealed || readOnly}
                    className="absolute inset-0 left-12 p-4 bg-transparent text-[#d4d4d4] outline-none resize-none leading-6 w-[calc(100%-3rem)] h-full selection:bg-accent-primary/20 z-0 caret-white"
                    spellCheck={false}
                    style={{ whiteSpace: 'pre', overflowWrap: 'normal' }}
                />

                {solutionRevealed && (
                    <div className="absolute inset-0 bg-bg-dark/40 backdrop-blur-sm flex items-center justify-center z-20 pointer-events-none">
                        <div className="bg-bg-card border border-accent-danger/50 p-4 rounded-lg shadow-2xl flex flex-col items-center gap-3 animate-pulse">
                            <span className="text-accent-danger font-bold text-sm uppercase tracking-tighter">Sabotage Intel: Solution Revealed</span>
                            <span className="text-text-secondary text-xs">Closing in 5 seconds...</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CodeEditor;
