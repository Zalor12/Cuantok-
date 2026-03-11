
import React, { useState } from 'react';
import { 
  BookOpen, 
  TrendingUp, 
  Zap, 
  Youtube, 
  Coins, 
  Sparkles, 
  ChevronRight, 
  ChevronLeft,
  PlayCircle,
  Wallet,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const STEPS = [
  {
    title: "Selamat Datang di CuanTok OS",
    description: "Sistem Operasi masa depan di mana kreativitasmu dibayar langsung dengan koin digital.",
    icon: <Sparkles size={48} className="text-yellow-400" />,
    color: "from-zinc-900 to-zinc-800"
  },
  {
    title: "Nonton & Cuan (CuanTok AI)",
    description: "Buka aplikasi CuanTok AI, tonton video, dan kumpulkan koin. Tap layar untuk 'Boost' kecepatan koinmu!",
    icon: <TrendingUp size={48} className="text-emerald-500" />,
    color: "from-emerald-900/20 to-zinc-900"
  },
  {
    title: "Kreator AI (Gemini Veo)",
    description: "Gunakan tab 'Misi Cuan' di CuanTok AI untuk membuat video AI unik hanya dengan teks. Setiap video yang dibuat memberimu 100 koin!",
    icon: <PlayCircle size={48} className="text-purple-500" />,
    color: "from-purple-900/20 to-zinc-900"
  },
  {
    title: "Strategi Cuan (DUITGPT)",
    description: "Bingung mau bisnis apa? Tanya DUITGPT. Masukkan modal dan skillmu, AI akan buatkan rencana step-by-step.",
    icon: <Zap size={48} className="text-yellow-500" />,
    color: "from-yellow-900/20 to-zinc-900"
  },
  {
    title: "Ide Konten (TubeGen AI)",
    description: "Ingin jadi YouTuber? TubeGen AI memberikan judul, sudut pandang, dan hook yang viral untuk videomu.",
    icon: <Youtube size={48} className="text-red-600" />,
    color: "from-red-900/20 to-zinc-900"
  },
  {
    title: "Tarik Saldo",
    description: "Kumpulkan minimal 10.000 koin dan tarik ke DANA, GoPay, OVO, atau Rekening Bank di tab Dompet.",
    icon: <Wallet size={48} className="text-blue-500" />,
    color: "from-blue-900/20 to-zinc-900"
  }
];

export const TutorialApp: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const next = () => setCurrentStep(s => Math.min(s + 1, STEPS.length - 1));
  const prev = () => setCurrentStep(s => Math.max(s - 1, 0));

  return (
    <div className="flex flex-col h-full bg-black text-white font-sans overflow-hidden">
      {/* Header */}
      <header className="p-6 border-b border-white/10 flex items-center gap-3 bg-zinc-900/50 backdrop-blur-xl">
        <div className="p-2 bg-blue-600 rounded-xl">
          <BookOpen size={20} />
        </div>
        <div>
          <h1 className="text-sm font-black uppercase tracking-widest">Tutorial & Panduan</h1>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tighter">Cara Cuan Maksimal di CuanTok OS</p>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 relative flex flex-col items-center justify-center p-8 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className={`w-full max-w-lg bg-gradient-to-br ${STEPS[currentStep].color} border border-white/10 p-10 rounded-[48px] shadow-2xl relative overflow-hidden`}
          >
            {/* Background Decor */}
            <div className="absolute -right-10 -bottom-10 opacity-5">
              {STEPS[currentStep].icon}
            </div>

            <div className="relative z-10 flex flex-col items-center text-center space-y-6">
              <div className="p-6 bg-white/5 rounded-full backdrop-blur-xl border border-white/10 mb-4">
                {STEPS[currentStep].icon}
              </div>
              <h2 className="text-3xl font-black uppercase italic tracking-tighter leading-none">
                {STEPS[currentStep].title}
              </h2>
              <p className="text-zinc-400 font-medium leading-relaxed">
                {STEPS[currentStep].description}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Progress Dots */}
        <div className="flex gap-2 mt-12">
          {STEPS.map((_, i) => (
            <div 
              key={i} 
              className={`h-1.5 rounded-full transition-all duration-500 ${i === currentStep ? 'w-8 bg-blue-500' : 'w-2 bg-zinc-800'}`}
            />
          ))}
        </div>
      </main>

      {/* Footer Controls */}
      <footer className="p-8 flex justify-between items-center bg-zinc-900/50 border-t border-white/10">
        <button 
          onClick={prev}
          disabled={currentStep === 0}
          className="flex items-center gap-2 text-zinc-500 hover:text-white disabled:opacity-0 transition-all font-black uppercase text-xs tracking-widest"
        >
          <ChevronLeft size={20} /> Sebelumnya
        </button>

        {currentStep === STEPS.length - 1 ? (
          <button 
            className="bg-emerald-500 text-black px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center gap-2"
          >
            <CheckCircle2 size={18} /> Mulai Cuan Sekarang
          </button>
        ) : (
          <button 
            onClick={next}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-lg shadow-blue-600/20 active:scale-95 transition-all flex items-center gap-2"
          >
            Lanjut <ChevronRight size={20} />
          </button>
        )}
      </footer>
    </div>
  );
};
