
import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { LayoutGrid, Clock, Wifi, Battery, Volume2 } from 'lucide-react';

interface TaskbarProps {
  activeWindows: { id: string, title: string, icon: React.ReactNode }[];
  onStartClick: () => void;
  onWindowClick: (id: string) => void;
  focusedWindowId: string | null;
}

export const Taskbar: React.FC<TaskbarProps> = ({ activeWindows, onStartClick, onWindowClick, focusedWindowId }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-12 bg-zinc-900/80 backdrop-blur-2xl border-t border-white/10 flex items-center justify-between px-4 z-[1000]">
      <div className="flex items-center gap-2">
        <button 
          onClick={onStartClick}
          className="p-2 hover:bg-white/10 rounded-xl text-emerald-400 transition-all active:scale-90"
        >
          <LayoutGrid size={20} />
        </button>

        <div className="h-6 w-px bg-white/10 mx-2" />

        <div className="flex items-center gap-1">
          {activeWindows.map(win => (
            <button
              key={win.id}
              onClick={() => onWindowClick(win.id)}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-2 transition-all ${focusedWindowId === win.id ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-zinc-500'}`}
            >
              <div className="scale-75">{win.icon}</div>
              <span className="text-[10px] font-bold uppercase tracking-tight hidden sm:block">{win.title}</span>
              {focusedWindowId === win.id && (
                <motion.div layoutId="active-indicator" className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-emerald-500 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4 text-zinc-400">
        <div className="flex items-center gap-3 mr-2">
          <Volume2 size={14} />
          <Wifi size={14} />
          <Battery size={14} />
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-black tracking-tighter text-zinc-300">
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          <span className="text-[8px] font-bold uppercase text-zinc-500">
            {time.toLocaleDateString([], { day: 'numeric', month: 'short' })}
          </span>
        </div>
      </div>
    </div>
  );
};
