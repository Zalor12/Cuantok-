
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Send, Bot, User, Loader2, Zap, Target, TrendingUp, ChevronRight, ListChecks } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const STORAGE_KEY = 'duitgpt_messages_v1';

export const DuitGPTApp: React.FC = () => {
  const [messages, setMessages] = useState<{role: 'user' | 'assistant', content: string}[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse DuitGPT messages', e);
      }
    }
    return [
      { role: 'assistant', content: '# Selamat Datang di DUITGPT\n\nSaya adalah asisten AI strategis Anda untuk mencari peluang cuan. Beritahu saya modal, keahlian, atau waktu yang Anda miliki, dan saya akan buatkan rencana **step-by-step** yang realistis.' }
    ];
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  const downloadPlan = (content: string) => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rencana_Cuan_${new Date().getTime()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const chat = ai.chats.create({
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: "You are DUITGPT, a strategic financial AI assistant integrated into CuanTok OS. Your mission is to help users find realistic and actionable ways to make money. You must provide step-by-step plans. Be direct, strategic, and data-driven. Use Indonesian as the primary language. Format your responses with clear headings and bullet points for steps.",
        },
      });

      const response = await chat.sendMessage({ message: userMsg });
      setMessages(prev => [...prev, { role: 'assistant', content: response.text || 'Maaf, strategi tidak dapat dimuat saat ini.' }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Koneksi ke server strategi terputus. Coba lagi nanti.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-black text-zinc-100 font-mono">
      {/* Brutalist Header */}
      <header className="border-b-4 border-emerald-500 p-6 flex justify-between items-center bg-zinc-900">
        <div className="flex items-center gap-4">
          <div className="bg-emerald-500 p-3 rotate-3 shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)]">
            <Zap size={24} className="text-black" fill="currentColor" />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tighter italic">DUITGPT <span className="text-emerald-500">v2.0</span></h1>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Strategic Money-Making AI</p>
          </div>
        </div>
        <div className="hidden md:flex gap-4">
            <div className="flex flex-col items-end">
                <span className="text-[8px] font-black text-zinc-600 uppercase">Status</span>
                <span className="text-[10px] font-black text-emerald-500 uppercase flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Online
                </span>
            </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - Quick Stats/Actions */}
        <aside className="w-16 md:w-48 border-r-2 border-zinc-800 bg-zinc-900/50 flex flex-col items-center md:items-stretch p-4 gap-6">
            <div className="space-y-6">
                <SidebarItem icon={<Target size={20} />} label="Target" active />
                <SidebarItem icon={<TrendingUp size={20} />} label="Analisis" />
                <SidebarItem icon={<ListChecks size={20} />} label="Rencana" />
            </div>
            <div className="mt-auto pt-6 border-t border-zinc-800">
                <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20 text-center">
                    <p className="text-[8px] font-black text-emerald-500 uppercase mb-1">Success Rate</p>
                    <p className="text-lg font-black text-white">94%</p>
                </div>
            </div>
        </aside>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-zinc-950 relative">
            {/* Grid Background */}
            <div className="absolute inset-0 opacity-5 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 relative z-10 custom-scrollbar">
                {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[90%] md:max-w-[80%] flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        <div className={`w-10 h-10 shrink-0 flex items-center justify-center border-2 ${msg.role === 'user' ? 'bg-emerald-500 border-white text-black' : 'bg-zinc-800 border-emerald-500 text-emerald-500'}`}>
                            {msg.role === 'user' ? <User size={20} /> : <Zap size={20} fill="currentColor" />}
                        </div>
                        <div className={`p-5 relative ${msg.role === 'user' ? 'bg-zinc-900 border-r-4 border-emerald-500' : 'bg-zinc-900 border-l-4 border-white'}`}>
                            <div className="markdown-body text-sm leading-relaxed">
                                <ReactMarkdown>{msg.content}</ReactMarkdown>
                            </div>
                            {msg.role === 'assistant' && i === messages.length - 1 && !isLoading && (
                                <div className="mt-4 pt-4 border-t border-zinc-800 flex gap-2">
                                    <button 
                                        onClick={() => downloadPlan(msg.content)}
                                        className="text-[10px] font-black uppercase tracking-widest bg-emerald-500 text-black px-3 py-1 hover:bg-white transition-colors"
                                    >
                                        Simpan Rencana
                                    </button>
                                    <button className="text-[10px] font-black uppercase tracking-widest border border-zinc-700 px-3 py-1 hover:bg-zinc-800 transition-colors">Detail Teknis</button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                ))}
                {isLoading && (
                <div className="flex justify-start">
                    <div className="flex gap-4">
                        <div className="w-10 h-10 bg-zinc-800 border-2 border-emerald-500 text-emerald-500 flex items-center justify-center animate-pulse">
                            <Zap size={20} fill="currentColor" />
                        </div>
                        <div className="bg-zinc-900 p-5 border-l-4 border-white flex items-center gap-3">
                            <Loader2 size={16} className="animate-spin text-emerald-500" />
                            <span className="text-xs font-black uppercase tracking-widest animate-pulse">Menghitung Strategi...</span>
                        </div>
                    </div>
                </div>
                )}
            </div>

            {/* Input Area */}
            <div className="p-6 bg-zinc-900 border-t-2 border-zinc-800 relative z-10">
                <div className="flex gap-4 max-w-4xl mx-auto">
                    <div className="flex-1 relative group">
                        <input 
                            type="text" 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Tulis modal/keahlianmu (misal: 'modal 1jt, jago desain')..."
                            className="w-full bg-black border-2 border-zinc-800 px-6 py-4 text-sm outline-none focus:border-emerald-500 transition-all font-bold placeholder:text-zinc-700"
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-zinc-700 uppercase pointer-events-none group-focus-within:opacity-0 transition-opacity">
                            Press Enter
                        </div>
                    </div>
                    <button 
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                        className="px-8 bg-emerald-500 text-black font-black uppercase tracking-widest hover:bg-white disabled:bg-zinc-800 disabled:text-zinc-600 transition-all active:scale-95 shadow-[4px_4px_0px_0px_rgba(16,185,129,0.3)]"
                    >
                        <Send size={24} />
                    </button>
                </div>
                <div className="mt-4 flex justify-center gap-6">
                    <QuickPrompt label="Modal Kecil" onClick={() => setInput("Saya punya modal 500rb, apa strategi terbaik?")} />
                    <QuickPrompt label="Tanpa Modal" onClick={() => setInput("Saya ingin cari uang tanpa modal, hanya punya HP.")} />
                    <QuickPrompt label="Skill AI" onClick={() => setInput("Bagaimana cara cuan pakai AI Gemini?")} />
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

const SidebarItem: React.FC<{ icon: React.ReactNode, label: string, active?: boolean }> = ({ icon, label, active }) => (
    <button className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all ${active ? 'bg-emerald-500 text-black shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)]' : 'text-zinc-500 hover:text-white hover:bg-zinc-800'}`}>
        {icon}
        <span className="hidden md:block text-[10px] font-black uppercase tracking-widest">{label}</span>
    </button>
);

const QuickPrompt: React.FC<{ label: string, onClick: () => void }> = ({ label, onClick }) => (
    <button 
        onClick={onClick}
        className="text-[9px] font-black uppercase tracking-widest text-zinc-500 hover:text-emerald-500 flex items-center gap-1 transition-colors"
    >
        <ChevronRight size={12} /> {label}
    </button>
);
