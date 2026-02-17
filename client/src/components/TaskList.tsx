import React, { useState } from 'react';
import { CheckCircle2, Circle, AlertCircle, Lightbulb, ChevronDown, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { TASK_CATEGORIES } from '../data/tasks';

interface Task {
    id: string;
    title: string;
    description: string;
    category: 'algorithms' | 'debugging' | 'testing' | 'refactoring' | 'api' | 'database';
    status: 'pending' | 'completed' | 'failed';
    difficulty: 'easy' | 'medium' | 'hard';
    hints?: string[];
}

interface TaskListProps {
    tasks: Task[];
    activeTaskId: string | null;
    onSelectTask: (id: string) => void;
    enableHints?: boolean;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, activeTaskId, onSelectTask, enableHints = true }) => {
    const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['algorithms', 'debugging']));
    const [showHint, setShowHint] = useState<string | null>(null);

    // Group tasks by category
    const tasksByCategory = tasks.reduce((acc, task) => {
        if (!acc[task.category]) {
            acc[task.category] = [];
        }
        acc[task.category].push(task);
        return acc;
    }, {} as Record<string, Task[]>);

    const toggleCategory = (category: string) => {
        setExpandedCategories(prev => {
            const newSet = new Set(prev);
            if (newSet.has(category)) {
                newSet.delete(category);
            } else {
                newSet.add(category);
            }
            return newSet;
        });
    };

    const completedCount = tasks.filter(t => t.status === 'completed').length;

    return (
        <div className="flex flex-col h-full bg-bg-card border border-border-dim rounded-xl overflow-hidden shadow-xl">
            <div className="px-4 py-3 border-b border-border-dim flex items-center justify-between">
                <h3 className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-text-secondary">Sprint Backlog</h3>
                <span className="text-[10px] bg-accent-primary/10 text-accent-primary px-2 py-0.5 rounded-full border border-accent-primary/20">
                    {completedCount}/{tasks.length} Done
                </span>
            </div>

            {/* Progress Bar */}
            <div className="h-1 bg-bg-dark">
                <div
                    className="h-full bg-gradient-to-r from-accent-primary to-accent-secondary transition-all duration-500"
                    style={{ width: `${(completedCount / tasks.length) * 100}%` }}
                />
            </div>

            <div className="flex-1 overflow-y-auto terminal-scroll">
                {Object.entries(tasksByCategory).map(([category, categoryTasks]) => {
                    const categoryInfo = TASK_CATEGORIES[category as keyof typeof TASK_CATEGORIES];
                    const isExpanded = expandedCategories.has(category);
                    const categoryCompleted = categoryTasks.filter(t => t.status === 'completed').length;

                    return (
                        <div key={category} className="border-b border-border-dim/50 last:border-b-0">
                            {/* Category Header */}
                            <button
                                onClick={() => toggleCategory(category)}
                                className="w-full px-3 py-2 flex items-center gap-2 hover:bg-bg-hover/30 transition-colors"
                            >
                                {isExpanded ? (
                                    <ChevronDown size={14} className="text-text-secondary" />
                                ) : (
                                    <ChevronRight size={14} className="text-text-secondary" />
                                )}
                                <span className="text-sm">{categoryInfo?.icon || '📁'}</span>
                                <span className="text-xs font-medium text-text-primary">{categoryInfo?.name || category}</span>
                                <span className="text-[10px] text-text-secondary ml-auto">
                                    {categoryCompleted}/{categoryTasks.length}
                                </span>
                            </button>

                            {/* Category Tasks */}
                            {isExpanded && (
                                <div className="pb-2">
                                    {categoryTasks.map((task) => (
                                        <div key={task.id} className="px-2">
                                            <button
                                                onClick={() => onSelectTask(task.id)}
                                                className={clsx(
                                                    "w-full text-left p-2 rounded-lg border transition-all duration-200 group ml-4",
                                                    activeTaskId === task.id
                                                        ? "bg-bg-hover border-accent-secondary/50 shadow-inner"
                                                        : "border-transparent hover:bg-bg-hover/50 hover:border-border-dim"
                                                )}
                                            >
                                                <div className="flex items-start gap-2">
                                                    <div className="mt-0.5 flex-shrink-0">
                                                        {task.status === 'completed' ? (
                                                            <CheckCircle2 size={14} className="text-accent-primary" />
                                                        ) : task.status === 'failed' ? (
                                                            <AlertCircle size={14} className="text-accent-danger" />
                                                        ) : (
                                                            <Circle size={14} className="text-text-secondary opacity-40 group-hover:opacity-100" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="text-xs font-medium text-text-primary truncate">{task.title}</div>
                                                        <div className="flex items-center gap-2 mt-0.5">
                                                            <span className={clsx(
                                                                "text-[9px] uppercase font-bold",
                                                                task.difficulty === 'easy' && "text-accent-primary",
                                                                task.difficulty === 'medium' && "text-yellow-500",
                                                                task.difficulty === 'hard' && "text-accent-danger"
                                                            )}>
                                                                {task.difficulty}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Hint Button */}
                                                    {enableHints && task.hints && task.hints.length > 0 && task.status !== 'completed' && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setShowHint(showHint === task.id ? null : task.id);
                                                            }}
                                                            className={clsx(
                                                                "p-1 rounded transition-colors flex-shrink-0",
                                                                showHint === task.id
                                                                    ? "bg-yellow-500/20 text-yellow-500"
                                                                    : "bg-bg-dark/50 text-text-secondary hover:text-yellow-500"
                                                            )}
                                                            title="Show hint"
                                                        >
                                                            <Lightbulb size={12} />
                                                        </button>
                                                    )}
                                                </div>

                                                {/* Hint Display */}
                                                {showHint === task.id && task.hints && (
                                                    <div className="mt-2 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded text-[10px] text-yellow-100">
                                                        💡 <strong>Hint:</strong> {task.hints[0]}
                                                    </div>
                                                )}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default TaskList;
