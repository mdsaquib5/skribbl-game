import React, { useState, useRef, useEffect } from 'react';
import useStore from '../store/useGameStore';
import { IoSend as Send } from 'react-icons/io5';

const Chat = () => {
    const [msg, setMsg] = useState('');
    const { socket, roomId, messages, currentDrawerId } = useStore();
    const chatRef = useRef<HTMLDivElement>(null);

    const isDrawer = socket?.id === currentDrawerId;

    useEffect(() => {
        if (chatRef.current) {
            chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!msg.trim()) return;

        socket?.emit('guess', { roomId, text: msg });
        setMsg('');
    };


    return (
        <div className="bg-slate-900 rounded-2xl shadow-xl flex flex-col border border-slate-800 overflow-hidden h-full">
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between font-bold text-slate-400 uppercase tracking-tighter items-center">
                <span>Live Chat</span>
                <span className="text-[10px] bg-green-900/30 text-green-500 px-2 py-1 rounded-full font-bold border border-green-800/30">Guess word</span>
            </div>

            <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-900 scroll-smooth">
                {messages.length === 0 && (
                    <div className="text-center text-slate-700 text-xs py-10 font-bold uppercase italic tracking-widest">Type your guess</div>
                )}
                {messages.map((m, i) => (
                    <div key={i} className={`flex flex-col ${m.system ? 'items-center my-2' : ''}`}>
                        {m.system ? (
                            <span className="bg-green-100 text-green-700 text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-tighter border border-green-200 shadow-sm">{m.text}</span>
                        ) : (
                            <div className="flex flex-col">
                                <span className="text-[10px] text-slate-600 font-bold uppercase ml-1 mb-1">{m.playerName}</span>
                                <div className="bg-slate-800 text-slate-300 p-2.5 rounded-xl rounded-tl-none text-sm shadow-sm inline-block max-w-[95%] border border-slate-700 transition-all hover:bg-slate-700">
                                    {m.text}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <form onSubmit={handleSend} className="p-4 border-t border-slate-800 bg-slate-950 flex gap-2">
                <input
                    disabled={isDrawer}
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    className="flex-1 p-3 border-none rounded-xl bg-slate-800 text-white placeholder:text-slate-600 shadow-inner text-sm focus:ring-2 focus:ring-green-500 outline-none disabled:bg-slate-900 disabled:opacity-50"
                    placeholder={isDrawer ? "Drawing..." : "Enter guess..."}
                />
                <button type="submit" disabled={isDrawer} className="bg-green-600 hover:bg-green-500 text-white p-3 rounded-xl transition-all shadow-lg active:scale-95 disabled:bg-slate-700">
                    <Send size={20} />
                </button>
            </form>
        </div>
    );
};

export default Chat;

