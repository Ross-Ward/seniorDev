import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { clsx } from 'clsx';

interface Message {
    id: string;
    playerId: string;
    playerName: string;
    content: string;
    timestamp: string; // serialized Date
}

interface ChatProps {
    messages: Message[];
    onSendMessage: (content: string) => void;
    currentPlayerId: string;
}

const Chat: React.FC<ChatProps> = ({ messages, onSendMessage, currentPlayerId }) => {
    const [inputText, setInputText] = useState('');
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (inputText.trim()) {
            onSendMessage(inputText);
            setInputText('');
        }
    };

    return (
        <div className="flex-1 glass-panel rounded-xl flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-border-dim flex items-center gap-2">
                <MessageSquare size={14} className="text-accent-secondary" />
                <h3 className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-text-secondary">Slack Connect</h3>
            </div>
            <div className="flex-1 p-4 flex flex-col min-h-0">
                <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 mb-4 terminal-scroll">
                    <div className="space-y-4 opacity-50">
                        <div className="text-[10px] text-center italic text-text-secondary border-b border-border-dim pb-2 mb-4">Sprint channel opened</div>
                        <div className="space-y-1">
                            <div className="text-[10px] font-bold text-accent-secondary">System Bot</div>
                            <div className="text-[11px] bg-bg-hover p-2 rounded-lg inline-block">Welcome to Sprint ID: #8821. Good luck team!</div>
                        </div>
                    </div>

                    {messages.map((msg) => {
                        const isMe = msg.playerId === currentPlayerId;
                        return (
                            <div key={msg.id} className={clsx("flex flex-col gap-1", isMe ? "items-end" : "items-start")}>
                                <div className="text-[10px] font-bold text-text-secondary flex items-center gap-1.5">
                                    {msg.playerName}
                                    <span className="text-[9px] font-normal opacity-50">
                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <div className={clsx(
                                    "text-[11px] p-2 rounded-lg max-w-[90%] break-words",
                                    isMe
                                        ? "bg-accent-secondary/10 text-accent-secondary border border-accent-secondary/20 rounded-tr-none"
                                        : "bg-bg-hover text-text-primary border border-border-dim rounded-tl-none"
                                )}>
                                    {msg.content}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <form onSubmit={handleSubmit} className="relative mt-auto">
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Type a message..."
                        className="w-full bg-bg-dark border border-border-dim rounded-lg pl-3 pr-10 py-2 text-xs outline-none focus:border-accent-secondary transition-colors"
                    />
                    <button
                        type="submit"
                        disabled={!inputText.trim()}
                        className="absolute right-1 top-1 p-1.5 text-accent-secondary hover:text-white disabled:opacity-30 transition-colors"
                    >
                        <Send size={14} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Chat;
