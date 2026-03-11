
import React, { useState, useCallback } from 'react';
import { AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  Box, 
  Sparkles, 
  Settings as SettingsIcon, 
  Globe,
  LayoutGrid,
  X,
  Zap,
  Youtube,
  BookOpen
} from 'lucide-react';

// Apps
import { CuanTokApp } from './components/apps/CuanTokApp';
import { VoxelApp } from './components/apps/VoxelApp';
import { GeminiApp } from './components/apps/GeminiApp';
import { SettingsApp } from './components/apps/SettingsApp';
import { BrowserApp } from './components/apps/BrowserApp';
import { DuitGPTApp } from './components/apps/DuitGPTApp';
import { TubeGenApp } from './components/apps/TubeGenApp';
import { TutorialApp } from './components/apps/TutorialApp';

// OS Components
import { Window } from './components/os/Window';
import { DesktopIcon } from './components/os/DesktopIcon';
import { Taskbar } from './components/os/Taskbar';

interface WindowState {
  id: string;
  title: string;
  icon: React.ReactNode;
  component: React.ReactNode;
  isMaximized?: boolean;
}

const APPS = [
  { id: 'cuantok', title: 'CuanTok AI', icon: <TrendingUp size={24} />, color: 'bg-emerald-500 text-black', component: <CuanTokApp /> },
  { id: 'voxel', title: 'Voxel World', icon: <Box size={24} />, color: 'bg-indigo-500 text-white', component: <VoxelApp /> },
  { id: 'gemini', title: 'Gemini AI', icon: <Sparkles size={24} />, color: 'bg-purple-500 text-white', component: <GeminiApp /> },
  { id: 'duitgpt', title: 'DUITGPT', icon: <Zap size={24} />, color: 'bg-yellow-500 text-black', component: <DuitGPTApp /> },
  { id: 'tubegen', title: 'TubeGen AI', icon: <Youtube size={24} />, color: 'bg-red-600 text-white', component: <TubeGenApp /> },
  { id: 'tutorial', title: 'Tutorial', icon: <BookOpen size={24} />, color: 'bg-blue-600 text-white', component: <TutorialApp /> },
  { id: 'browser', title: 'Browser', icon: <Globe size={24} />, color: 'bg-blue-500 text-white', component: <BrowserApp /> },
  { id: 'settings', title: 'Settings', icon: <SettingsIcon size={24} />, color: 'bg-zinc-700 text-white', component: <SettingsApp /> },
];

const App: React.FC = () => {
  const [openWindows, setOpenWindows] = useState<WindowState[]>([]);
  const [focusedWindowId, setFocusedWindowId] = useState<string | null>(null);
  const [isStartMenuOpen, setIsStartMenuOpen] = useState(false);

  const openApp = useCallback((appId: string) => {
    const app = APPS.find(a => a.id === appId);
    if (!app) return;

    if (openWindows.find(w => w.id === appId)) {
      setFocusedWindowId(appId);
      setIsStartMenuOpen(false);
      return;
    }

    setOpenWindows(prev => [...prev, { 
      id: app.id, 
      title: app.title, 
      icon: app.icon, 
      component: app.component 
    }]);
    setFocusedWindowId(app.id);
    setIsStartMenuOpen(false);
  }, [openWindows]);

  const closeWindow = useCallback((id: string) => {
    setOpenWindows(prev => prev.filter(w => w.id !== id));
    if (focusedWindowId === id) {
      setFocusedWindowId(null);
    }
  }, [focusedWindowId]);

  const focusWindow = useCallback((id: string) => {
    setFocusedWindowId(id);
  }, []);

  return (
    <div className="h-screen w-screen bg-black overflow-hidden relative font-sans selection:bg-emerald-500/30">
      {/* Desktop Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-black to-zinc-900" />
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
        
        {/* Animated Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 blur-[120px] rounded-full animate-pulse delay-700" />
      </div>

      {/* Desktop Icons */}
      <div className="absolute inset-0 z-10 p-8 grid grid-cols-1 sm:grid-flow-col sm:grid-rows-6 gap-4 w-fit">
        {APPS.map(app => (
          <DesktopIcon 
            key={app.id}
            id={app.id}
            title={app.title}
            icon={app.icon}
            color={app.color}
            onClick={() => openApp(app.id)}
          />
        ))}
      </div>

      {/* Windows Layer */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        <AnimatePresence>
          {openWindows.map((win, idx) => (
            <div key={win.id} className="pointer-events-auto">
              <Window
                id={win.id}
                title={win.title}
                icon={win.icon}
                onClose={closeWindow}
                onFocus={focusWindow}
                zIndex={focusedWindowId === win.id ? 100 : 30 + idx}
              >
                {win.component}
              </Window>
            </div>
          ))}
        </AnimatePresence>
      </div>

      {/* Start Menu Overlay */}
      <AnimatePresence>
        {isStartMenuOpen && (
          <>
            <div 
              className="fixed inset-0 z-[900] bg-black/20 backdrop-blur-sm" 
              onClick={() => setIsStartMenuOpen(false)}
            />
            <Window
              id="start-menu"
              title="CuanTok OS Menu"
              icon={<LayoutGrid size={18} />}
              onClose={() => setIsStartMenuOpen(false)}
              onFocus={() => {}}
              zIndex={1001}
            >
              <div className="p-6 grid grid-cols-3 gap-4 bg-zinc-900 h-full overflow-y-auto">
                {APPS.map(app => (
                  <button
                    key={app.id}
                    onClick={() => openApp(app.id)}
                    className="flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-white/5 transition-all group"
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform ${app.color}`}>
                      {app.icon}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 group-hover:text-white">
                      {app.title}
                    </span>
                  </button>
                ))}
              </div>
            </Window>
          </>
        )}
      </AnimatePresence>

      {/* Taskbar */}
      <div className="absolute bottom-0 left-0 w-full z-[1000]">
        <Taskbar 
          activeWindows={openWindows}
          onStartClick={() => setIsStartMenuOpen(!isStartMenuOpen)}
          onWindowClick={focusWindow}
          focusedWindowId={focusedWindowId}
        />
      </div>

      {/* Global Styles */}
      <style>{`
        .markdown-body {
          font-family: inherit;
          line-height: 1.6;
        }
        .markdown-body p {
          margin-bottom: 1rem;
        }
        .markdown-body code {
          background: rgba(255, 255, 255, 0.1);
          padding: 0.2rem 0.4rem;
          border-radius: 0.3rem;
          font-family: monospace;
        }
        .markdown-body pre {
          background: rgba(0, 0, 0, 0.3);
          padding: 1rem;
          border-radius: 0.5rem;
          overflow-x: auto;
          margin-bottom: 1rem;
        }
      `}</style>
    </div>
  );
};

export default App;
