
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { VideoItem, UserWallet, Transaction, AppTab, WithdrawMethod, DailyTask } from '../../types';
import { 
  Home, 
  Wallet, 
  PlusCircle, 
  Heart, 
  MessageCircle, 
  Share2, 
  Coins,
  ChevronUp,
  ChevronDown,
  Sparkles,
  Loader2,
  TrendingUp,
  DollarSign,
  Users,
  Copy,
  CheckCircle2,
  ArrowRightLeft,
  Smartphone,
  Building2,
  X,
  History as HistoryIcon,
  Gift,
  AlertCircle,
  QrCode,
  Info,
  Clapperboard,
  Calendar,
  Zap
} from 'lucide-react';

const INITIAL_TASKS: DailyTask[] = [
  { id: 'watch_5', title: 'Nonton 5 Video', reward: 250, progress: 0, target: 5, isCompleted: false, type: 'watch' },
  { id: 'share_3', title: 'Share 3 Kali', reward: 150, progress: 0, target: 3, isCompleted: false, type: 'share' },
  { id: 'create_1', title: 'Buat 1 Video AI', reward: 500, progress: 0, target: 1, isCompleted: false, type: 'create' },
];

const STORAGE_KEY = 'cuantok_wallet_v1';

const INITIAL_VIDEOS: VideoItem[] = [
  {
    id: '1',
    url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    creator: '@king_cuan',
    description: 'Beneran cair! Nonton video 5 menit dapet saldo DANA gratis. Cek link di bio! #cuan #dana #gratis',
    likes: 58200,
    comments: 2400
  },
  {
    id: '2',
    url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    creator: '@ai_pinter',
    description: 'Bikin video keren kayak gini cuma pake HP & AI Gemini. Cobain tab "Cuan" sekarang! #ai #gemini #tutorial',
    likes: 15400,
    comments: 920
  }
];

const GENERATION_MESSAGES = [
  "Gemini sedang merangkai imajinasimu...",
  "Menyusun frame demi frame dengan AI...",
  "Hampir selesai, video sedang dirender...",
  "Menghaluskan tekstur dan pencahayaan...",
  "Memberikan sentuhan akhir pada videomu..."
];

export const CuanTokApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.FEED);
  const [videos, setVideos] = useState<VideoItem[]>(INITIAL_VIDEOS);
  const [currentVideoIdx, setCurrentVideoIdx] = useState(0);
  const [wallet, setWallet] = useState<UserWallet>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse wallet', e);
      }
    }
    return {
      balance: 15450, 
      history: [],
      inviteCode: 'CUAN' + Math.floor(Math.random() * 9000 + 1000),
      totalInvites: 5,
      referrals: [
        { id: '1', username: 'Budi_01', joinedAt: Date.now() - 86400000, bonus: 1000 },
        { id: '2', username: 'Siska_Ceria', joinedAt: Date.now() - 172800000, bonus: 1000 },
      ],
      tasks: INITIAL_TASKS,
      lastCheckIn: 0
    };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wallet));
  }, [wallet]);
  
  const [watchProgress, setWatchProgress] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genMessageIdx, setGenMessageIdx] = useState(0);
  const [prompt, setPrompt] = useState('');
  const [showToast, setShowToast] = useState<string | null>(null);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawMethod, setWithdrawMethod] = useState<WithdrawMethod | null>(null);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawTarget, setWithdrawTarget] = useState('');
  const [floatingCoins, setFloatingCoins] = useState<{ id: string, x: number, y: number, driftX: number, rotation: number }[]>([]);

  // Multiplier logic
  useEffect(() => {
    if (activeTab === AppTab.FEED) {
      const multInterval = setInterval(() => {
        setMultiplier(prev => Math.min(prev + 0.1, 3));
      }, 5000);
      return () => clearInterval(multInterval);
    } else {
      setMultiplier(1);
    }
  }, [activeTab]);

  // Auto-watching simulation
  useEffect(() => {
    if (activeTab === AppTab.FEED) {
      const interval = setInterval(() => {
        setWatchProgress(prev => {
          if (prev >= 100) {
            addReward(50, 'Bonus Menonton Video', 'watch');
            updateTaskProgress('watch');
            triggerToast('Bonus Nonton +50 Koin! 🪙');
            return 0;
          }
          return Math.min(prev + (2 * multiplier), 100);
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [activeTab, currentVideoIdx, multiplier]);

  const boostProgress = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Math.random().toString(36).substring(2, 11);
    const driftX = (Math.random() - 0.5) * 120; // Random horizontal drift
    const rotation = (Math.random() - 0.5) * 180; // Random rotation
    
    setFloatingCoins(prev => [...prev, { id, x, y, driftX, rotation }]);
    setTimeout(() => {
        setFloatingCoins(prev => prev.filter(c => c.id !== id));
    }, 1000);

    setWatchProgress(prev => {
        const next = Math.min(prev + 1.5, 100);
        if (next >= 100 && prev < 100) {
            // Trigger reward if boost completes it
            addReward(50, 'Bonus Menonton Video', 'watch');
            updateTaskProgress('watch');
            triggerToast('Bonus Nonton +50 Koin! 🪙');
            return 0;
        }
        return next;
    });
  };

  const updateTaskProgress = (type: DailyTask['type']) => {
    setWallet(prev => {
      const updatedTasks = prev.tasks?.map(task => {
        if (task.type === type && !task.isCompleted) {
          const newProgress = task.progress + 1;
          const isCompleted = newProgress >= task.target;
          if (isCompleted) {
            // We'll add the reward in the next tick or here
            setTimeout(() => {
               addReward(task.reward, `Misi Selesai: ${task.title}`, 'task');
               triggerToast(`Misi Selesai! +${task.reward} Koin 🪙`);
            }, 100);
          }
          return { ...task, progress: newProgress, isCompleted };
        }
        return task;
      });
      return { ...prev, tasks: updatedTasks };
    });
  };

  const handleDailyCheckIn = () => {
    const now = Date.now();
    const today = new Date().setHours(0, 0, 0, 0);
    const lastCheckInDay = new Date(wallet.lastCheckIn || 0).setHours(0, 0, 0, 0);

    if (today === lastCheckInDay) {
      return triggerToast('Sudah absen hari ini! Datang lagi besok ya.');
    }

    const reward = 200;
    addReward(reward, 'Absen Harian', 'checkin');
    setWallet(prev => ({ ...prev, lastCheckIn: now }));
    triggerToast(`Absen Berhasil! +${reward} Koin 🪙`);
  };

  // Message rotation during generation
  useEffect(() => {
    let interval: any;
    if (isGenerating) {
      interval = setInterval(() => {
        setGenMessageIdx(prev => (prev + 1) % GENERATION_MESSAGES.length);
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  const addReward = (amount: number, description: string, type: Transaction['type']) => {
    const newTx: Transaction = {
      id: Math.random().toString(36).substring(2, 11).toUpperCase(),
      amount,
      type,
      timestamp: Date.now(),
      description,
      status: 'success'
    };
    setWallet(prev => ({
      ...prev,
      balance: prev.balance + amount,
      history: [newTx, ...prev.history]
    }));
  };

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleGenerateVideo = async () => {
    if (!prompt.trim()) return;

    try {
      const hasKey = await (window as any).aistudio?.hasSelectedApiKey();
      if (!hasKey) {
          await (window as any).aistudio?.openSelectKey();
      }

      setIsGenerating(true);
      setGenMessageIdx(0);

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '9:16'
        }
      });

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      if (operation.response?.generatedVideos?.[0]?.video?.uri) {
        const downloadLink = operation.response.generatedVideos[0].video.uri;
        const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const blob = await response.blob();
        const videoUrl = URL.createObjectURL(blob);

        const newVideo: VideoItem = {
          id: 'AI-' + Date.now(),
          url: videoUrl,
          creator: '@kreator_ai_kamu',
          description: prompt,
          likes: 0,
          comments: 0,
          isAiGenerated: true
        };

        setVideos(prev => [newVideo, ...prev]);
        setCurrentVideoIdx(0);
        setActiveTab(AppTab.FEED);
        addReward(100, 'Bonus Kreator AI', 'create');
        updateTaskProgress('create');
        triggerToast('Video AI Berhasil Dibuat! +100 Koin 🪙');
      } else {
          throw new Error("Video generation returned no URI.");
      }
    } catch (error: any) {
      console.error(error);
      if (error.message?.includes("Requested entity was not found.")) {
          await (window as any).aistudio?.openSelectKey();
      } else {
          alert('Gagal membuat video AI. Pastikan Anda memiliki saldo API yang cukup dan coba lagi.');
      }
    } finally {
      setIsGenerating(false);
      setPrompt('');
    }
  };

  const handleWithdraw = () => {
    const amount = parseInt(withdrawAmount);
    if (isNaN(amount) || amount < 10000) return alert('Minimal penarikan 10.000 Koin (Rp 10.000)');
    if (amount > wallet.balance) return alert('Saldo tidak mencukupi');
    if (!withdrawTarget) return alert('Harap isi nomor HP/Rekening tujuan');

    const newTx: Transaction = {
      id: 'WD-' + Date.now().toString().slice(-6),
      amount: -amount,
      type: 'withdraw',
      timestamp: Date.now(),
      description: `Tarik ke ${withdrawMethod} (${withdrawTarget})`,
      status: 'pending'
    };

    setWallet(prev => ({
      ...prev,
      balance: prev.balance - amount,
      history: [newTx, ...prev.history]
    }));
    setShowWithdrawModal(false);
    setWithdrawAmount('');
    setWithdrawTarget('');
    setWithdrawMethod(null);
    triggerToast('Permintaan penarikan dikirim! 💸');
  };

  const shareAffiliate = () => {
    const text = `Woi! Nonton video di CuanTok dapet duit beneran. Nih pake kode gua: ${wallet.inviteCode}. Download sekarang!`;
    updateTaskProgress('share');
    if (navigator.share) {
      navigator.share({
        title: 'CuanTok AI',
        text: text,
        url: window.location.href
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(text);
      triggerToast('Link referral disalin!');
    }
  };

  return (
    <div className="flex flex-col h-full bg-black text-white overflow-hidden select-none font-sans relative">
      {/* Dynamic Header */}
      <header className="absolute top-0 left-0 w-full z-40 p-4 pt-8 flex justify-between items-center bg-gradient-to-b from-black/95 to-transparent backdrop-blur-sm">
        <div className="flex items-center gap-2">
            <div className="bg-emerald-500 p-2 rounded-2xl shadow-lg shadow-emerald-500/20">
                <TrendingUp size={20} className="text-black" />
            </div>
            <span className="text-2xl font-black italic tracking-tighter">CUANTOK</span>
        </div>
        <div 
            onClick={() => setActiveTab(AppTab.WALLET)}
            className="bg-white/10 backdrop-blur-xl px-5 py-2.5 rounded-full border border-white/20 flex items-center gap-2.5 active:scale-95 transition-all shadow-xl cursor-pointer"
        >
            <Coins size={18} className="text-yellow-400" />
            <span className="font-extrabold text-sm">{(wallet.balance).toLocaleString('id-ID')}</span>
        </div>
      </header>

      {/* Viewport Content */}
      <main className="flex-1 relative">
        {activeTab === AppTab.FEED && (
          <div className="h-full relative overflow-hidden bg-zinc-950" onClick={boostProgress}>
            {floatingCoins.map(coin => (
                <div 
                    key={coin.id}
                    className="absolute z-[60] pointer-events-none animate-coin-float"
                    style={{ 
                        left: coin.x, 
                        top: coin.y,
                        '--drift-x': `${coin.driftX}px`,
                        '--rotation': `${coin.rotation}deg`
                    } as any}
                >
                    <Coins size={28} className="text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]" />
                </div>
            ))}
            <video 
              key={videos[currentVideoIdx].url}
              src={videos[currentVideoIdx].url} 
              autoPlay loop muted playsInline
              className="w-full h-full object-cover pointer-events-none"
            />
            
            {/* Mobile Interaction Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/20 flex flex-col justify-end p-6 pb-28 pointer-events-none">
                <div className="flex justify-between items-end">
                    <div className="flex-1 pr-16 space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 border-2 border-white shadow-xl flex items-center justify-center font-black text-sm">
                                {videos[currentVideoIdx].creator[1].toUpperCase()}
                            </div>
                            <div className="flex flex-col">
                                <span className="font-black text-sm">{videos[currentVideoIdx].creator}</span>
                                <span className="text-[10px] text-emerald-400 font-bold">Verifikasied Creator</span>
                            </div>
                            <button className="bg-white text-black text-[10px] px-4 py-1.5 rounded-full font-black uppercase tracking-tight ml-2 pointer-events-auto">Ikuti</button>
                        </div>
                        <p className="text-sm text-zinc-100 line-clamp-2 leading-snug">{videos[currentVideoIdx].description}</p>
                        
                        <div className="flex items-center gap-3 bg-emerald-500/10 w-fit px-5 py-2.5 rounded-2xl backdrop-blur-xl border border-emerald-500/30 relative overflow-hidden">
                            {multiplier > 1 && (
                                <div className="absolute top-0 right-0 bg-yellow-500 text-black text-[8px] font-black px-2 py-0.5 rounded-bl-lg animate-pulse">
                                    {multiplier.toFixed(1)}x SPEED
                                </div>
                            )}
                            <div className="relative w-10 h-10 flex items-center justify-center">
                                <svg className="w-full h-full transform -rotate-90 absolute">
                                    <circle cx="20" cy="20" r="18" fill="transparent" stroke="rgba(16, 185, 129, 0.1)" strokeWidth="4" />
                                    <circle cx="20" cy="20" r="18" fill="transparent" stroke="#10b981" strokeWidth="4" 
                                        strokeDasharray={113} strokeDashoffset={113 - (113 * watchProgress) / 100}
                                        className="transition-all duration-300 ease-out"
                                    />
                                </svg>
                                <Coins size={16} className={`text-yellow-400 ${multiplier > 1.5 ? 'animate-spin' : 'animate-bounce'}`} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-emerald-400 uppercase">Misi Menonton</span>
                                <span className="text-xs font-black text-white">{Math.floor(watchProgress)}% <span className="text-[10px] text-zinc-500 font-normal ml-1">(Tap to Boost)</span></span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-7 items-center pointer-events-auto">
                        <div className="flex flex-col items-center gap-1.5">
                            <div className="bg-white/10 p-4 rounded-full backdrop-blur-xl border border-white/20 active:scale-125 transition-transform">
                                <Heart size={30} fill="white" className="text-white" />
                            </div>
                            <span className="text-[11px] font-black">{(videos[currentVideoIdx].likes / 1000).toFixed(1)}K</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5">
                            <div className="bg-white/10 p-4 rounded-full backdrop-blur-xl border border-white/20">
                                <MessageCircle size={30} />
                            </div>
                            <span className="text-[11px] font-black">{videos[currentVideoIdx].comments}</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5">
                            <div className="bg-emerald-500 p-4 rounded-full shadow-2xl shadow-emerald-500/50 active:scale-95 transition-transform">
                                <Share2 size={30} className="text-black" />
                            </div>
                            <span className="text-[11px] font-black">Share</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Buttons */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-5 z-50">
                <button onClick={() => currentVideoIdx > 0 && setCurrentVideoIdx(v => v-1)} disabled={currentVideoIdx === 0}
                    className="p-4 rounded-2xl bg-black/50 backdrop-blur-2xl border border-white/10 disabled:opacity-20 active:bg-white/20">
                    <ChevronUp size={28} />
                </button>
                <button onClick={() => currentVideoIdx < videos.length - 1 && setCurrentVideoIdx(v => v+1)} disabled={currentVideoIdx === videos.length - 1}
                    className="p-4 rounded-2xl bg-black/50 backdrop-blur-2xl border border-white/10 disabled:opacity-20 active:bg-white/20">
                    <ChevronDown size={28} />
                </button>
            </div>
          </div>
        )}

        {activeTab === AppTab.EARN && (
          <div className="h-full p-6 pt-28 pb-32 overflow-y-auto bg-zinc-950 scroll-smooth">
            <div className="max-w-md mx-auto space-y-8">
                {/* Daily Check-in Card */}
                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-[32px] flex items-center justify-between group active:scale-95 transition-all cursor-pointer" onClick={handleDailyCheckIn}>
                    <div className="flex items-center gap-4">
                        <div className="bg-emerald-500/10 p-4 rounded-2xl text-emerald-400 group-hover:bg-emerald-500 group-hover:text-black transition-all">
                            <Calendar size={28} />
                        </div>
                        <div>
                            <h3 className="font-black text-lg uppercase tracking-tight">Absen Harian</h3>
                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Dapatkan 200 Koin Gratis</p>
                        </div>
                    </div>
                    <div className="bg-zinc-800 px-4 py-2 rounded-xl text-[10px] font-black uppercase">
                        {new Date().setHours(0,0,0,0) === new Date(wallet.lastCheckIn || 0).setHours(0,0,0,0) ? 'Selesai' : 'Ambil'}
                    </div>
                </div>

                {/* Daily Tasks Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="font-black text-xs uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
                            <Zap size={16} className="text-yellow-400" /> Misi Harian
                        </h3>
                    </div>
                    <div className="space-y-3">
                        {wallet.tasks?.map(task => (
                            <div key={task.id} className="bg-zinc-900 border border-zinc-800 p-5 rounded-3xl relative overflow-hidden">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="space-y-1">
                                        <p className="font-black text-sm uppercase tracking-tight">{task.title}</p>
                                        <p className="text-[10px] text-emerald-400 font-black">+{task.reward} Koin</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{task.progress}/{task.target}</p>
                                    </div>
                                </div>
                                <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full transition-all duration-500 ${task.isCompleted ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                                        style={{ 
                                            width: `${((task.progress + (task.type === 'watch' ? watchProgress / 100 : 0)) / task.target) * 100}%` 
                                        }}
                                    ></div>
                                </div>
                                {task.isCompleted && (
                                    <div className="absolute top-2 right-2 rotate-12 opacity-20">
                                        <CheckCircle2 size={40} className="text-emerald-500" />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Affiliate Header Card */}
                <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 p-8 rounded-[40px] shadow-2xl relative overflow-hidden group">
                    <div className="absolute -right-8 -top-8 p-12 opacity-10 group-hover:rotate-12 transition-transform duration-500">
                      <Users size={160} />
                    </div>
                    <div className="flex items-center gap-3 mb-4">
                        <Gift className="text-yellow-300 animate-pulse" size={28} />
                        <h2 className="text-2xl font-black uppercase italic tracking-tighter">Affiliate Program</h2>
                    </div>
                    <p className="text-indigo-100 text-sm mb-8 leading-relaxed font-medium">Undang 1 teman dapet <span className="text-white font-black text-lg">1.000 Koin</span>. Nggak ada batas!</p>
                    
                    <div className="space-y-4">
                      <div className="bg-black/30 backdrop-blur-2xl p-6 rounded-3xl border border-white/10 flex justify-between items-center active:scale-95 transition-transform cursor-pointer" 
                          onClick={() => {navigator.clipboard.writeText(wallet.inviteCode); triggerToast('Kode Referral Disalin!');}}>
                          <div>
                              <p className="text-[10px] text-indigo-300 font-black uppercase tracking-widest mb-2">Kode Referral Anda</p>
                              <p className="text-3xl font-black tracking-[0.3em] text-white">{wallet.inviteCode}</p>
                          </div>
                          <div className="bg-indigo-500/50 p-3 rounded-2xl">
                            <Copy size={24} className="text-indigo-100" />
                          </div>
                      </div>
                      
                      <button 
                        onClick={shareAffiliate}
                        className="w-full bg-white text-indigo-700 py-5 rounded-3xl font-black uppercase text-sm shadow-2xl shadow-indigo-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                      >
                          <Share2 size={20} /> Undang & Share Link
                      </button>
                    </div>
                </div>

                {/* AI Creator hub - Dedicated Section */}
                <div className="bg-zinc-900 p-6 rounded-[32px] border border-zinc-800 space-y-5">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-500/20 rounded-xl text-purple-400">
                          <Sparkles size={22} />
                        </div>
                        <h2 className="text-xl font-black uppercase tracking-tight">AI Content Creator</h2>
                    </div>
                    
                    <div className="bg-black/30 p-4 rounded-2xl border border-zinc-800 flex items-start gap-3">
                      <Info size={16} className="text-purple-400 mt-0.5 shrink-0" />
                      <p className="text-[10px] text-zinc-400 font-medium leading-relaxed">
                        Tuliskan ide videomu di bawah. Gemini Veo akan menciptakan video unik berdurasi pendek untukmu. Dapatkan <span className="text-white font-bold">100 Koin</span> setiap video yang berhasil dipublikasikan!
                      </p>
                    </div>

                    <textarea 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Contoh: Seekor kucing astronot sedang menari di bulan dengan latar belakang bumi yang bercahaya..."
                        className="w-full h-32 bg-black border border-zinc-800 rounded-2xl p-5 text-white focus:border-purple-500 outline-none transition-all resize-none text-sm font-medium placeholder:text-zinc-600"
                    />
                    
                    <button 
                        onClick={handleGenerateVideo}
                        disabled={!prompt.trim() || isGenerating}
                        className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-zinc-800 disabled:text-zinc-500 py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg shadow-purple-500/20"
                    >
                        {isGenerating ? (
                          <>
                            <Loader2 size={20} className="animate-spin" />
                            Memproses...
                          </>
                        ) : (
                          <>
                            <Clapperboard size={20} /> 
                            Buat Video AI (+100)
                          </>
                        )}
                    </button>
                </div>

                {/* Referral List */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="font-black text-xs uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
                            <Users size={16} /> Teman Diundang ({wallet.totalInvites})
                        </h3>
                    </div>
                    <div className="space-y-3">
                        {wallet.referrals.map(ref => (
                          <div key={ref.id} className="bg-zinc-900 border border-zinc-800 p-4 rounded-3xl flex justify-between items-center">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center font-black text-zinc-500">
                                {ref.username[0]}
                              </div>
                              <div>
                                <p className="font-bold text-sm">{ref.username}</p>
                                <p className="text-[10px] text-zinc-600 font-bold uppercase">{new Date(ref.joinedAt).toLocaleDateString()}</p>
                              </div>
                            </div>
                            <div className="bg-emerald-500/10 px-3 py-1 rounded-full text-emerald-400 font-black text-xs">
                              +{ref.bonus.toLocaleString()}
                            </div>
                          </div>
                        ))}
                    </div>
                </div>
            </div>
          </div>
        )}

        {activeTab === AppTab.WALLET && (
          <div className="h-full p-6 pt-28 pb-32 bg-black overflow-y-auto">
            <div className="max-w-md mx-auto space-y-8">
                {/* Modern Balance Card */}
                <div className="bg-zinc-900 border border-zinc-800 p-10 rounded-[48px] shadow-2xl text-center relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-110 transition-transform duration-700">
                        <Wallet size={200} />
                    </div>
                    <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em] mb-4">Saldo Koin CuanTok</p>
                    <div className="flex items-center justify-center gap-4 mb-2">
                        <Coins size={44} className="text-yellow-400" />
                        <h2 className="text-6xl font-black tracking-tighter leading-none">{(wallet.balance).toLocaleString('id-ID')}</h2>
                    </div>
                    <div className="inline-flex items-center gap-2 bg-emerald-500/10 px-5 py-2 rounded-full text-emerald-400 text-xs font-black uppercase tracking-widest mb-10 border border-emerald-500/20">
                        <DollarSign size={14} /> Setara Rp {(wallet.balance).toLocaleString('id-ID')}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <button 
                          onClick={() => setShowWithdrawModal(true)}
                          className="bg-emerald-500 hover:bg-emerald-600 text-black py-5 rounded-3xl font-black uppercase text-xs tracking-widest shadow-xl shadow-emerald-500/30 active:scale-95 transition-all flex items-center justify-center gap-2"
                      >
                          <ArrowRightLeft size={18} /> Tarik Saldo
                      </button>
                      <button 
                          onClick={() => triggerToast('Segera Hadir: Top Up Koin')}
                          className="bg-zinc-800 hover:bg-zinc-700 text-white py-5 rounded-3xl font-black uppercase text-xs tracking-widest active:scale-95 transition-all flex items-center justify-center gap-2"
                      >
                          <QrCode size={18} /> Isi Saldo
                      </button>
                    </div>
                </div>

                {/* History Section */}
                <div className="space-y-4 px-2">
                    <div className="flex items-center justify-between">
                        <h3 className="font-black text-xs uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
                            <HistoryIcon size={16} /> Mutasi Saldo
                        </h3>
                    </div>
                    <div className="space-y-4">
                        {wallet.history.map(tx => (
                            <div key={tx.id} className="bg-zinc-900/40 p-5 rounded-3xl border border-zinc-900/80 flex justify-between items-center transition-all hover:bg-zinc-900">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-2xl ${tx.amount > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                                        {tx.type === 'withdraw' ? <ArrowRightLeft size={22} /> : tx.amount > 0 ? <PlusCircle size={22} /> : <X size={22} />}
                                    </div>
                                    <div className="space-y-0.5">
                                        <p className="font-bold text-sm text-zinc-200">{tx.description}</p>
                                        <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider">{new Date(tx.timestamp).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                                    </div>
                                </div>
                                <div className="text-right space-y-1">
                                    <p className={`font-black text-sm ${tx.amount > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                        {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString()}
                                    </p>
                                    <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${tx.status === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                                      {tx.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {wallet.history.length === 0 && (
                          <div className="text-center py-16 opacity-30">
                            <HistoryIcon size={48} className="mx-auto mb-4" />
                            <p className="text-xs font-bold uppercase tracking-widest">Belum ada transaksi</p>
                          </div>
                        )}
                    </div>
                </div>
            </div>
          </div>
        )}
      </main>

      {/* Generation Loading Overlay */}
      {isGenerating && (
        <div className="absolute inset-0 z-[100] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-8 animate-in fade-in duration-500">
          <div className="relative mb-12">
            <div className="absolute inset-0 bg-purple-500/20 blur-[80px] animate-pulse"></div>
            <div className="relative w-32 h-32 flex items-center justify-center">
              <Loader2 size={80} className="text-purple-500 animate-spin" />
              <Clapperboard size={32} className="absolute text-white animate-bounce" />
            </div>
          </div>
          
          <div className="text-center space-y-4 max-w-sm">
            <h2 className="text-2xl font-black uppercase italic tracking-tighter">Membuat Keajaiban...</h2>
            <p className="text-zinc-400 font-bold text-sm transition-all duration-500">
              {GENERATION_MESSAGES[genMessageIdx]}
            </p>
            <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden mt-8">
              <div className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 animate-progress"></div>
            </div>
            <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest pt-4">Proses ini memakan waktu sekitar 1-2 menit</p>
          </div>
        </div>
      )}

      {/* Modern Android Bottom Sheet Withdrawal */}
      {showWithdrawModal && (
          <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/90 backdrop-blur-md p-0 animate-in fade-in duration-300">
              <div className="bg-zinc-950 w-full max-w-md rounded-t-[50px] border-t border-zinc-800 p-8 pt-10 pb-16 shadow-[0_-20px_50px_-12px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom-full duration-500">
                  <div className="w-16 h-1.5 bg-zinc-800 rounded-full mx-auto mb-10"></div>
                  <div className="flex justify-between items-center mb-10">
                      <div className="space-y-1">
                        <h2 className="text-3xl font-black uppercase italic tracking-tighter">Pilih Metode</h2>
                        <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Proses Instan & Aman</p>
                      </div>
                      <button onClick={() => setShowWithdrawModal(false)} className="p-3 bg-zinc-900 rounded-2xl text-zinc-500 active:scale-90 transition-all"><X size={24} /></button>
                  </div>

                  {!withdrawMethod ? (
                      <div className="space-y-6">
                        <div className="grid grid-cols-3 gap-4">
                            {(['DANA', 'GoPay', 'OVO'] as WithdrawMethod[]).map(m => (
                              <button key={m} onClick={() => setWithdrawMethod(m)} className="bg-zinc-900 border border-zinc-800 p-6 rounded-[32px] flex flex-col items-center gap-3 active:scale-95 transition-all group hover:border-emerald-500/50">
                                  <div className="bg-emerald-500/10 p-3 rounded-2xl text-emerald-400 group-hover:bg-emerald-500 group-hover:text-black transition-colors">
                                    <Smartphone size={24} />
                                  </div>
                                  <span className="font-black text-[10px] uppercase tracking-widest">{m}</span>
                              </button>
                            ))}
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            {(['BCA', 'BRI', 'Mandiri'] as WithdrawMethod[]).map(m => (
                              <button key={m} onClick={() => setWithdrawMethod(m)} className="bg-zinc-900 border border-zinc-800 p-6 rounded-[32px] flex flex-col items-center gap-3 active:scale-95 transition-all group hover:border-blue-500/50">
                                  <div className="bg-blue-500/10 p-3 rounded-2xl text-blue-400 group-hover:bg-blue-500 group-hover:text-black transition-colors">
                                    <Building2 size={24} />
                                  </div>
                                  <span className="font-black text-[10px] uppercase tracking-widest">{m}</span>
                              </button>
                            ))}
                        </div>
                        <div className="bg-zinc-900/50 p-5 rounded-3xl border border-zinc-800 flex gap-4 items-center">
                          <Info size={20} className="text-zinc-500 shrink-0" />
                          <p className="text-[10px] font-medium text-zinc-500 leading-relaxed">Pastikan nomor HP atau nomor rekening sudah sesuai. Kesalahan input bukan tanggung jawab CuanTok.</p>
                        </div>
                      </div>
                  ) : (
                      <div className="space-y-8 animate-in slide-in-from-right-4">
                          <div className="flex items-center gap-4 bg-zinc-900 p-5 rounded-3xl border border-zinc-800">
                               <div className={`p-3 rounded-2xl ${withdrawMethod === 'DANA' ? 'bg-sky-500' : 'bg-emerald-500'} text-black shadow-lg`}>
                                   {withdrawMethod === 'DANA' || withdrawMethod === 'GoPay' || withdrawMethod === 'OVO' ? <Smartphone size={20} /> : <Building2 size={20} />}
                               </div>
                               <div className="flex flex-col">
                                 <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest leading-none mb-1">Metode Dipilih</span>
                                 <span className="font-black text-lg uppercase tracking-tight">{withdrawMethod}</span>
                               </div>
                               <button onClick={() => setWithdrawMethod(null)} className="ml-auto bg-zinc-800 px-4 py-2 rounded-xl text-[10px] font-black text-white uppercase active:scale-95">Ganti</button>
                          </div>
                          
                          <div className="space-y-5">
                              <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-4">Jumlah Koin (Min. 10.000)</label>
                                <input 
                                  type="number" 
                                  placeholder="Contoh: 10000" 
                                  value={withdrawAmount}
                                  onChange={e => setWithdrawAmount(e.target.value)}
                                  className="w-full bg-zinc-900 border-2 border-zinc-800 p-6 rounded-[28px] outline-none focus:border-emerald-500 font-black text-xl tracking-tight transition-all"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-4">Tujuan Penarikan</label>
                                <input 
                                  type="text" 
                                  placeholder={['DANA', 'GoPay', 'OVO'].includes(withdrawMethod) ? "Nomor HP (08...)" : "Nomor Rekening"}
                                  value={withdrawTarget}
                                  onChange={e => setWithdrawTarget(e.target.value)}
                                  className="w-full bg-zinc-900 border-2 border-zinc-800 p-6 rounded-[28px] outline-none focus:border-emerald-500 font-black text-sm tracking-widest transition-all"
                                />
                              </div>
                          </div>

                          <button 
                            onClick={handleWithdraw}
                            className="w-full bg-white text-black py-6 rounded-[32px] font-black uppercase text-sm tracking-[0.2em] active:scale-95 transition-all shadow-2xl shadow-white/10"
                          >
                              Konfirmasi Tarik
                          </button>
                      </div>
                  )}
              </div>
          </div>
      )}

      {/* Floating Bottom Navigation (Glassmorphism) */}
      <nav className="absolute bottom-6 left-6 right-6 z-50 h-20 bg-zinc-900/80 backdrop-blur-3xl border border-white/10 rounded-[40px] p-2 flex justify-between items-center shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
        <button onClick={() => setActiveTab(AppTab.FEED)} className={`flex-1 flex flex-col items-center gap-1.5 py-4 transition-all duration-300 ${activeTab === AppTab.FEED ? 'text-emerald-400 scale-110' : 'text-zinc-500 hover:text-zinc-300'}`}>
            <Home size={26} fill={activeTab === AppTab.FEED ? "currentColor" : "transparent"} strokeWidth={activeTab === AppTab.FEED ? 2.5 : 2} />
            <span className="text-[10px] font-black uppercase tracking-tighter">Beranda</span>
        </button>
        <button onClick={() => setActiveTab(AppTab.EARN)} className={`flex-1 flex flex-col items-center gap-1.5 py-4 transition-all duration-300 ${activeTab === AppTab.EARN ? 'text-emerald-400 scale-110' : 'text-zinc-500 hover:text-zinc-300'}`}>
            <PlusCircle size={26} fill={activeTab === AppTab.EARN ? "currentColor" : "transparent"} strokeWidth={activeTab === AppTab.EARN ? 2.5 : 2} />
            <span className="text-[10px] font-black uppercase tracking-tighter">Misi Cuan</span>
        </button>
        <button onClick={() => setActiveTab(AppTab.WALLET)} className={`flex-1 flex flex-col items-center gap-1.5 py-4 transition-all duration-300 ${activeTab === AppTab.WALLET ? 'text-emerald-400 scale-110' : 'text-zinc-500 hover:text-zinc-300'}`}>
            <Wallet size={26} fill={activeTab === AppTab.WALLET ? "currentColor" : "transparent"} strokeWidth={activeTab === AppTab.WALLET ? 2.5 : 2} />
            <span className="text-[10px] font-black uppercase tracking-tighter">Dompet</span>
        </button>
      </nav>

      {/* Modern Toast Notification */}
      {showToast && (
          <div className="absolute top-28 left-6 right-6 z-50 animate-in fade-in slide-in-from-top-8 duration-500 pointer-events-none">
              <div className="bg-emerald-500/95 backdrop-blur-xl text-black px-8 py-4 rounded-[28px] font-black shadow-2xl flex items-center gap-4 border-2 border-emerald-400 mx-auto max-w-sm">
                  <div className="bg-black/20 p-2 rounded-xl">
                    <CheckCircle2 size={24} />
                  </div>
                  <span className="text-sm uppercase tracking-tight leading-none">{showToast}</span>
              </div>
          </div>
      )}

      <style>{`
        @keyframes progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        @keyframes coin-float {
          0% { 
            transform: translate(0, 0) rotate(0deg) scale(0.5); 
            opacity: 0; 
          }
          15% {
            transform: translate(0, -10px) rotate(0deg) scale(1.3);
            opacity: 1;
          }
          100% { 
            transform: translate(var(--drift-x), -200px) rotate(var(--rotation)) scale(2.5); 
            opacity: 0; 
          }
        }
        .animate-progress {
          animation: progress 60s linear infinite;
        }
        .animate-coin-float {
          animation: coin-float 1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>
    </div>
  );
};
