
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Minus, Square, Maximize2 } from 'lucide-react';

interface WindowProps {
  id: string;
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  onClose: (id: string) => void;
  onFocus: (id: string) => void;
  zIndex: number;
  isMaximized?: boolean;
}

export const Window: React.FC<WindowProps> = ({ id, title, icon, children, onClose, onFocus, zIndex, isMaximized: initialMaximized = false }) => {
  const [isMaximized, setIsMaximized] = useState(initialMaximized);

  return (
    <motion.div
      drag={!isMaximized}
      dragMomentum={false}
      onPointerDown={() => onFocus(id)}
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ 
        opacity: 1, 
        scale: 1, 
        y: 0,
        width: isMaximized ? '100%' : '800px',
        height: isMaximized ? 'calc(100% - 48px)' : '600px',
        top: isMaximized ? 0 : '10%',
        left: isMaximized ? 0 : '15%',
      }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      style={{ zIndex, position: 'absolute' }}
      className={`bg-zinc-900 border border-zinc-800 shadow-2xl flex flex-col overflow-hidden ${isMaximized ? 'rounded-none' : 'rounded-2xl'}`}
    >
      {/* Title Bar */}
      <div 
        className="h-12 bg-zinc-900/80 backdrop-blur-md border-b border-zinc-800 flex items-center justify-between px-4 cursor-grab active:cursor-grabbing shrink-0"
        onDoubleClick={() => setIsMaximized(!isMaximized)}
      >
        <div className="flex items-center gap-3">
          <div className="text-zinc-400">{icon}</div>
          <span className="text-xs font-black uppercase tracking-widest text-zinc-300">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-500 transition-colors"><Minus size={14} /></button>
          <button 
            onClick={() => setIsMaximized(!isMaximized)}
            className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-500 transition-colors"
          >
            {isMaximized ? <Square size={12} /> : <Maximize2 size={14} />}
          </button>
          <button 
            onClick={() => onClose(id)}
            className="p-1.5 hover:bg-rose-500/20 hover:text-rose-500 rounded-lg text-zinc-500 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden relative">
        {children}
      </div>
    </motion.div>
  );
};
