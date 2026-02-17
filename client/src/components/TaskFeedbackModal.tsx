import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Lightbulb,
    CheckCircle2,
    XCircle,
    BookOpen,
    Code,
    ChevronDown,
    ChevronUp,
    ExternalLink
} from 'lucide-react';
import { clsx } from 'clsx';

interface TaskFeedback {
    taskId: string;
    taskTitle: string;
    isCorrect: boolean;
    userSolution: string;
    correctSolution: string;
    explanation: string;
    hints: string[];
    learningResources?: { title: string; url: string }[];
}

interface TaskFeedbackModalProps {
    feedback: TaskFeedback | null;
    isOpen: boolean;
    onClose: () => void;
    onNextTask: () => void;
}

const TaskFeedbackModal: React.FC<TaskFeedbackModalProps> = ({
    feedback,
    isOpen,
    onClose,
    onNextTask
}) => {
    const [showSolution, setShowSolution] = useState(false);
    const [showExplanation, setShowExplanation] = useState(false);

    if (!isOpen || !feedback) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-bg-dark/90 backdrop-blur-sm p-4"
            >
                <motion.div
                    initial={{ scale: 0.95, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.95, y: 20 }}
                    className="w-full max-w-2xl bg-bg-card rounded-2xl border border-border-dim overflow-hidden"
                >
                    {/* Header */}
                    <div className={clsx(
                        "p-6 text-center",
                        feedback.isCorrect
                            ? "bg-gradient-to-r from-accent-primary/20 to-accent-secondary/20"
                            : "bg-gradient-to-r from-accent-danger/20 to-yellow-500/20"
                    )}>
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', delay: 0.1 }}
                        >
                            {feedback.isCorrect ? (
                                <CheckCircle2 size={48} className="text-accent-primary mx-auto mb-3" />
                            ) : (
                                <XCircle size={48} className="text-accent-danger mx-auto mb-3" />
                            )}
                        </motion.div>
                        <h2 className={clsx(
                            "text-2xl font-bold mb-1",
                            feedback.isCorrect ? "text-accent-primary" : "text-accent-danger"
                        )}>
                            {feedback.isCorrect ? 'Task Completed!' : 'Not Quite Right'}
                        </h2>
                        <p className="text-text-secondary text-sm">{feedback.taskTitle}</p>
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-4 max-h-[400px] overflow-y-auto terminal-scroll">
                        {/* Explanation */}
                        <div className="space-y-2">
                            <button
                                onClick={() => setShowExplanation(!showExplanation)}
                                className="w-full flex items-center justify-between p-3 rounded-lg bg-bg-dark/50 hover:bg-bg-dark/70 transition-colors"
                            >
                                <div className="flex items-center gap-2">
                                    <BookOpen size={16} className="text-accent-secondary" />
                                    <span className="font-medium text-sm">Explanation</span>
                                </div>
                                {showExplanation ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </button>
                            <AnimatePresence>
                                {showExplanation && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="overflow-hidden"
                                    >
                                        <p className="text-sm text-text-secondary p-3 bg-bg-dark/30 rounded-lg">
                                            {feedback.explanation}
                                        </p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Correct Solution */}
                        {!feedback.isCorrect && (
                            <div className="space-y-2">
                                <button
                                    onClick={() => setShowSolution(!showSolution)}
                                    className="w-full flex items-center justify-between p-3 rounded-lg bg-bg-dark/50 hover:bg-bg-dark/70 transition-colors"
                                >
                                    <div className="flex items-center gap-2">
                                        <Code size={16} className="text-accent-primary" />
                                        <span className="font-medium text-sm">View Correct Solution</span>
                                    </div>
                                    {showSolution ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                </button>
                                <AnimatePresence>
                                    {showSolution && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <pre className="text-xs font-mono p-4 bg-bg-dark rounded-lg overflow-x-auto border border-border-dim">
                                                <code className="text-accent-primary">
                                                    {feedback.correctSolution}
                                                </code>
                                            </pre>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}

                        {/* Hints Used */}
                        {feedback.hints.length > 0 && (
                            <div className="space-y-2">
                                <h4 className="text-xs font-bold uppercase tracking-widest text-text-secondary flex items-center gap-2">
                                    <Lightbulb size={12} className="text-yellow-400" />
                                    Hints Available
                                </h4>
                                <div className="space-y-1">
                                    {feedback.hints.map((hint, i) => (
                                        <div
                                            key={i}
                                            className="text-xs p-2 bg-yellow-400/5 border border-yellow-400/20 rounded-lg text-text-secondary"
                                        >
                                            <span className="text-yellow-400 font-bold">#{i + 1}</span> {hint}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Learning Resources */}
                        {feedback.learningResources && feedback.learningResources.length > 0 && (
                            <div className="space-y-2">
                                <h4 className="text-xs font-bold uppercase tracking-widest text-text-secondary">
                                    Learn More
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {feedback.learningResources.map((resource, i) => (
                                        <a
                                            key={i}
                                            href={resource.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs px-3 py-1.5 bg-accent-secondary/10 text-accent-secondary rounded-full hover:bg-accent-secondary/20 transition-colors flex items-center gap-1"
                                        >
                                            {resource.title}
                                            <ExternalLink size={10} />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="p-4 border-t border-border-dim flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 py-3 rounded-lg bg-bg-dark/50 hover:bg-bg-dark text-text-secondary hover:text-text-primary transition-colors font-medium"
                        >
                            Close
                        </button>
                        <button
                            onClick={onNextTask}
                            className="flex-1 py-3 rounded-lg bg-accent-primary hover:bg-accent-primary/90 text-bg-dark font-bold transition-colors"
                        >
                            {feedback.isCorrect ? 'Next Task' : 'Try Again'}
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default TaskFeedbackModal;
