import React from 'react';
import { Settings, Clock, Zap, BookOpen, AlertTriangle } from 'lucide-react';
import { clsx } from 'clsx';

interface GameSettings {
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
    totalSprints: number;
    emergencyMeetingLimit: number;
}

interface GameSettingsProps {
    settings: GameSettings;
    onSettingsChange: (settings: Partial<GameSettings>) => void;
    isHost: boolean;
}

const CATEGORIES = [
    { id: 'algorithms', name: 'Algorithms', description: 'Sorting, searching, recursion' },
    { id: 'debugging', name: 'Debugging', description: 'Fix broken code' },
    { id: 'testing', name: 'Testing', description: 'Write test cases' },
    { id: 'refactoring', name: 'Refactoring', description: 'Improve code quality' },
    { id: 'api', name: 'API', description: 'REST endpoints, data handling' },
    { id: 'database', name: 'Database', description: 'SQL queries, data operations' },
];

const GameSettingsComponent: React.FC<GameSettingsProps> = ({ settings, onSettingsChange, isHost }) => {
    const handleCategoryToggle = (categoryId: string) => {
        const newCategories = settings.categories.includes(categoryId)
            ? settings.categories.filter(c => c !== categoryId)
            : [...settings.categories, categoryId];
        onSettingsChange({ categories: newCategories });
    };

    if (!isHost) {
        return (
            <div className="bg-bg-card border border-border-dim rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                    <Settings size={14} className="text-text-secondary" />
                    <h3 className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-text-secondary">Game Settings</h3>
                </div>
                <div className="text-xs text-text-secondary opacity-60 text-center py-4">
                    Only the host can modify game settings
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-bg-dark/50 p-2 rounded">
                        <span className="text-text-secondary">Timer:</span>
                        <span className="text-text-primary ml-1">{Math.floor(settings.timerDuration / 60)}m</span>
                    </div>
                    <div className="bg-bg-dark/50 p-2 rounded">
                        <span className="text-text-secondary">Impostors:</span>
                        <span className="text-text-primary ml-1">{settings.impostorCount}</span>
                    </div>
                    <div className="bg-bg-dark/50 p-2 rounded">
                        <span className="text-text-secondary">Difficulty:</span>
                        <span className="text-text-primary ml-1 capitalize">{settings.difficulty}</span>
                    </div>
                    <div className="bg-bg-dark/50 p-2 rounded">
                        <span className="text-text-secondary">Release Cycle:</span>
                        <span className="text-text-primary ml-1">{settings.totalSprints} Sprints</span>
                    </div>
                    <div className="bg-bg-dark/50 p-2 rounded col-span-2">
                        <span className="text-text-secondary">Realistic Mode:</span>
                        <span className="text-text-primary ml-1">{settings.realisticMode ? 'Enabled' : 'Disabled'}</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-bg-card border border-border-dim rounded-xl p-4 space-y-4 max-h-[70vh] overflow-y-auto terminal-scroll">
            <div className="flex items-center gap-2">
                <Settings size={14} className="text-accent-secondary" />
                <h3 className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-text-secondary">Game Settings</h3>
            </div>

            {/* Timer Duration */}
            <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs text-text-secondary">
                    <Clock size={12} />
                    Sprint Duration: {Math.floor(settings.timerDuration / 60)}m
                </label>
                <input
                    type="range"
                    min={300}
                    max={900}
                    step={60}
                    value={settings.timerDuration}
                    onChange={(e) => onSettingsChange({ timerDuration: parseInt(e.target.value) })}
                    className="w-full h-2 bg-bg-dark rounded-lg appearance-none cursor-pointer accent-accent-primary"
                />
            </div>

            {/* Total Sprints */}
            <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs text-text-secondary">
                    <Zap size={12} className="text-accent-primary" />
                    Sprints until Release: {settings.totalSprints}
                </label>
                <input
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={settings.totalSprints}
                    onChange={(e) => onSettingsChange({ totalSprints: parseInt(e.target.value) })}
                    className="w-full h-2 bg-bg-dark rounded-lg appearance-none cursor-pointer accent-accent-primary"
                />
            </div>

            {/* Task Count */}
            <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs text-text-secondary">
                    <BookOpen size={12} />
                    Tasks per Sprint: {settings.taskCount}
                </label>
                <input
                    type="range"
                    min={3}
                    max={15}
                    step={1}
                    value={settings.taskCount}
                    onChange={(e) => onSettingsChange({ taskCount: parseInt(e.target.value) })}
                    className="w-full h-2 bg-bg-dark rounded-lg appearance-none cursor-pointer accent-accent-primary"
                />
            </div>

            {/* Categories */}
            <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs text-text-secondary">
                    <BookOpen size={12} />
                    Available Categories
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => handleCategoryToggle(cat.id)}
                            className={clsx(
                                "p-2 rounded text-left transition-all border text-[10px]",
                                settings.categories.includes(cat.id)
                                    ? "bg-accent-primary/10 border-accent-primary/30 text-text-primary"
                                    : "bg-bg-dark border-border-dim text-text-secondary hover:border-border-dim/70"
                            )}
                        >
                            <span className="font-bold">{cat.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Impostor Count */}
            <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs text-text-secondary">
                    <AlertTriangle size={12} />
                    Impostors: {settings.impostorCount}
                </label>
                <div className="flex gap-2">
                    {[1, 2, 3].map((count) => (
                        <button
                            key={count}
                            onClick={() => onSettingsChange({ impostorCount: count })}
                            className={clsx(
                                "flex-1 py-1.5 rounded text-xs font-bold transition-all",
                                settings.impostorCount === count
                                    ? "bg-accent-danger text-white"
                                    : "bg-bg-dark text-text-secondary hover:bg-bg-hover"
                            )}
                        >
                            {count}
                        </button>
                    ))}
                </div>
            </div>

            {/* Realistic Mode */}
            <div className="flex items-center justify-between p-2 bg-bg-dark/50 rounded border border-border-dim/50">
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-text-primary">Realistic Mode</span>
                    <span className="text-[10px] text-text-secondary opacity-60 italic">Enhanced difficulty</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={settings.realisticMode}
                        onChange={(e) => onSettingsChange({ realisticMode: e.target.checked })}
                    />
                    <div className="w-8 h-4 bg-bg-hover rounded-full peer peer-checked:bg-accent-primary after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:after:translate-x-full"></div>
                </label>
            </div>

            {/* Advanced Settings */}
            <details className="group">
                <summary className="text-[10px] uppercase font-bold text-text-secondary cursor-pointer hover:text-text-primary flex items-center gap-1 mb-2">
                    Advanced Config
                </summary>
                <div className="space-y-4 pl-2 border-l border-border-dim">
                    <div className="space-y-1">
                        <label className="text-[10px] text-text-secondary">Meetings per Player: {settings.emergencyMeetingLimit}</label>
                        <input
                            type="range"
                            min={1}
                            max={5}
                            value={settings.emergencyMeetingLimit}
                            onChange={(e) => onSettingsChange({ emergencyMeetingLimit: parseInt(e.target.value) })}
                            className="w-full h-1 bg-bg-dark rounded-lg appearance-none cursor-pointer accent-accent-secondary"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] text-text-secondary">Emergency Cooldown: {settings.emergencyCooldown}s</label>
                        <input
                            type="range"
                            min={30}
                            max={120}
                            step={10}
                            value={settings.emergencyCooldown}
                            onChange={(e) => onSettingsChange({ emergencyCooldown: parseInt(e.target.value) })}
                            className="w-full h-1 bg-bg-dark rounded-lg appearance-none cursor-pointer accent-accent-secondary"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] text-text-secondary">Sabotage Limit: {settings.sabotageLimit}</label>
                        <input
                            type="range"
                            min={1}
                            max={10}
                            value={settings.sabotageLimit}
                            onChange={(e) => onSettingsChange({ sabotageLimit: parseInt(e.target.value) })}
                            className="w-full h-1 bg-bg-dark rounded-lg appearance-none cursor-pointer accent-accent-danger"
                        />
                    </div>
                </div>
            </details>
        </div>
    );
};

export default GameSettingsComponent;
