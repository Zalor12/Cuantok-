
import React, { useState } from 'react';
import { Globe, ArrowLeft, ArrowRight, RotateCw, Search, X } from 'lucide-react';

export const BrowserApp: React.FC = () => {
  const [url, setUrl] = useState('https://www.google.com/search?igu=1');
  const [input, setInput] = useState('https://www.google.com/search?igu=1');

  const handleGo = (e: React.FormEvent) => {
    e.preventDefault();
    let target = input;
    if (!target.startsWith('http')) {
      target = 'https://www.google.com/search?q=' + encodeURIComponent(target) + '&igu=1';
    }
    setUrl(target);
    setInput(target);
  };

  return (
    <div className="flex flex-col h-full bg-white text-zinc-900 font-sans">
      {/* Toolbar */}
      <div className="p-2 bg-zinc-100 border-b border-zinc-200 flex items-center gap-2">
        <div className="flex gap-1">
          <button className="p-1.5 hover:bg-zinc-200 rounded-lg text-zinc-500"><ArrowLeft size={16} /></button>
          <button className="p-1.5 hover:bg-zinc-200 rounded-lg text-zinc-500"><ArrowRight size={16} /></button>
          <button className="p-1.5 hover:bg-zinc-200 rounded-lg text-zinc-500" onClick={() => setUrl(url)}><RotateCw size={16} /></button>
        </div>
        
        <form onSubmit={handleGo} className="flex-1 relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
            <Globe size={14} />
          </div>
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full bg-white border border-zinc-300 rounded-full pl-9 pr-4 py-1.5 text-xs outline-none focus:border-blue-500 transition-all"
          />
        </form>

        <button className="p-1.5 hover:bg-zinc-200 rounded-lg text-zinc-500"><Search size={16} /></button>
      </div>

      {/* Content */}
      <div className="flex-1 bg-zinc-50 relative">
        <iframe 
          src={url} 
          className="w-full h-full border-none"
          title="Browser Content"
        />
        {/* Overlay for cross-origin issues warning */}
        <div className="absolute bottom-4 right-4 bg-black/80 text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest pointer-events-none">
          Beberapa situs mungkin tidak dapat dimuat di dalam iframe
        </div>
      </div>
    </div>
  );
};
