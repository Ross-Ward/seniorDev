import React, { useState } from 'react';
import { Users, Shield, Terminal as TerminalIcon, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import GameSettings from './GameSettings';

interface GameSettingsType {
    timerDuration: number;
    impostorCount: number;
    taskCount: number;
    difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
    emergencyCooldown: number;
    sabotageCooldown: number;
    sabotageLimit: number;
    categories: string[];
    enableHints: boolean;
    meetingDuration: number;
    realisticMode: boolean;
}

interface LobbyProps {
    onJoin: (name: string, lobbyKey: string) => void;
    players: { id: string; name: string; color: string }[];
    onStart: () => void;
    isHost: boolean;
    lobbyKey: string;
    settings: GameSettingsType;
    onSettingsChange: (settings: Partial<GameSettingsType>) => void;
}

const Lobby: React.FC<LobbyProps> = ({
    onJoin,
    players,
    onStart,
    isHost,
    lobbyKey: currentLobbyKey,
    settings,
    onSettingsChange,
}) => {
    const [name, setName] = useState('');
    const [inputLobbyKey, setInputLobbyKey] = useState('');
    const [hasJoined, setHasJoined] = useState(false);

    const handleJoin = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim() && inputLobbyKey.trim()) {
            onJoin(name, inputLobbyKey);
            setHasJoined(true);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-bg-dark relative overflow-hidden p-4">
            <div className="scanline"></div>

            {/* Background decoration */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-primary/5 blur-[100px] rounded-full"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-secondary/5 blur-[100px] rounded-full"></div>

            <div className="flex gap-6 max-w-4xl w-full relative z-10">
                {/* Main Lobby Panel */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex-1 max-w-md glass-panel p-8 rounded-2xl shadow-2xl"
                >
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-16 h-16 bg-accent-primary/10 rounded-2xl flex items-center justify-center mb-4 border border-accent-primary/20">
                            <TerminalIcon size={32} className="text-accent-primary" />
                        </div>
                        <h1 className="text-3xl font-bold tracking-tighter text-white mb-2">SeniorDev</h1>
                        <p className="text-text-secondary text-center text-sm">Among Us, but for developers. Collaborate, debug, and find the impostor.</p>
                    </div>

                    {!hasJoined ? (
                        <form onSubmit={handleJoin} className="space-y-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-text-secondary uppercase mb-2 ml-1">Developer Alias</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="e.g. Linus Torvalds"
                                        className="w-full bg-bg-dark border border-border-dim focus:border-accent-primary transition-all outline-none rounded-lg px-4 py-3 text-white"
                                        autoFocus
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-text-secondary uppercase mb-2 ml-1">Lobby Key</label>
                                    <input
                                        type="text"
                                        value={inputLobbyKey}
                                        onChange={(e) => setInputLobbyKey(e.target.value)}
                                        placeholder="Enter a secret key"
                                        className="w-full bg-bg-dark border border-border-dim focus:border-accent-primary transition-all outline-none rounded-lg px-4 py-3 text-white"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="w-full py-3 bg-accent-primary hover:bg-accent-primary/90 text-bg-dark font-bold rounded-lg transition-all transform hover:scale-[1.02] active:scale-95 shadow-lg shadow-accent-primary/20"
                            >
                                Initialize Connection
                            </button>
                        </form>
                    ) : (
                        <div className="space-y-6">
                            <div className="bg-bg-hover/50 border border-border-dim rounded-lg p-4 text-center">
                                <span className="text-xs text-text-secondary uppercase font-bold block mb-1">Lobby Access Key</span>
                                <code className="text-accent-secondary font-mono text-lg tracking-widest">{currentLobbyKey}</code>
                                <p className="text-[10px] text-text-secondary mt-2">Send this key to your teammates to let them join.</p>
                            </div>

                            <div className="space-y-3">
                                <label className="block text-xs font-bold text-text-secondary uppercase mb-2 ml-1 flex items-center gap-2">
                                    <Users size={14} /> Active Connections ({players.length}/10)
                                </label>
                                <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-2 terminal-scroll">
                                    {players.map((p, i) => (
                                        <motion.div
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.1 }}
                                            key={p.id}
                                            className="flex items-center gap-3 bg-bg-hover/50 border border-border-dim px-4 py-2 rounded-lg"
                                        >
                                            <div
                                                className="w-6 h-6 rounded-full flex items-center justify-center text-bg-dark font-bold text-[10px]"
                                                style={{ backgroundColor: p.color }}
                                            >
                                                {p.name[0].toUpperCase()}
                                            </div>
                                            <span className="text-sm font-medium text-text-primary">{p.name}</span>
                                            {i === 0 && <span className="text-[10px] text-accent-secondary bg-accent-secondary/10 px-1.5 rounded ml-auto">Host</span>}
                                        </motion.div>
                                    ))}
                                </div>
                            </div>

                            {isHost ? (
                                <button
                                    onClick={onStart}
                                    disabled={players.length < 1}
                                    className="w-full py-3 bg-white hover:bg-white/90 text-bg-dark font-bold rounded-lg transition-all transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Sparkles size={18} />
                                    Start Sprint
                                </button>
                            ) : (
                                <div className="text-center p-4 bg-bg-hover/30 rounded-lg border border-border-dim animate-pulse">
                                    <p className="text-xs text-text-secondary">Waiting for Host to start the sprint...</p>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="mt-8 pt-6 border-t border-border-dim flex justify-center gap-4">
                        <div className="flex items-center gap-1.5 opacity-40 hover:opacity-100 transition-opacity cursor-help">
                            <Shield size={14} className="text-accent-secondary" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Secure Dev Env</span>
                        </div>
                    </div>
                </motion.div>

                {/* Settings Panel - Only show when joined */}
                {hasJoined && (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="w-80 flex-shrink-0"
                    >
                        <GameSettings
                            settings={settings}
                            onSettingsChange={onSettingsChange}
                            isHost={isHost}
                        />
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default Lobby;

