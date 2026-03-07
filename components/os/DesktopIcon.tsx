
import React from 'react';
import { motion } from 'motion/react';

interface DesktopIconProps {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
  onClick: () => void;
}

export const DesktopIcon: React.FC<DesktopIconProps> = ({ title, icon, color, onClick }) => {
  return (
    <motion.button
      whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="w-24 h-24 flex flex-col items-center justify-center gap-2 rounded-2xl transition-colors group"
    >
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:rotate-6 ${color}`}>
        {icon}
      </div>
      <span className="text-[10px] font-black uppercase tracking-widest text-white drop-shadow-md text-center px-1">
        {title}
      </span>
    </motion.button>
  );
};
