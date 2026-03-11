
import React, { useState } from 'react';
import { 
  Settings, 
  Palette, 
  Monitor, 
  Shield, 
  Info, 
  Bell, 
  Moon, 
  Sun, 
  Wifi, 
  Volume2, 
  Battery, 
  Cpu, 
  HardDrive,
  User,
  Lock,
  Globe,
  Zap,
  ChevronRight
} from 'lucide-react';

type SettingCategory = 'personalization' | 'system' | 'network' | 'security' | 'about';

export const SettingsApp: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<SettingCategory>('personalization');
  const [isDarkMode, setIsDarkMode] = useState(true);

  const categories = [
    { id: 'personalization', label: 'Personalisasi', icon: <Palette size={18} /> },
    { id: 'system', label: 'Sistem', icon: <Monitor size={18} /> },
    { id: 'network', label: 'Jaringan', icon: <Wifi size={18} /> },
    { id: 'security', label: 'Keamanan', icon: <Shield size={18} /> },
    { id: 'about', label: 'Tentang', icon: <Info size={18} /> },
  ];

  return (
    <div className="flex h-full bg-zinc-950 text-zinc-100 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 flex flex-col bg-zinc-900/30">
        <div className="p-6">
          <h1 className="text-xl font-black uppercase tracking-tighter flex items-center gap-3">
            <Settings className="text-emerald-500" /> Pengaturan
          </h1>
        </div>
        
        <nav className="flex-1 px-3 space-y-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as SettingCategory)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeCategory === cat.id 
                  ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                  : 'text-zinc-500 hover:bg-white/5 hover:text-zinc-300'
              }`}
            >
              {cat.icon}
              {cat.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-zinc-800">
          <div className="flex items-center gap-3 p-3 bg-zinc-900 rounded-2xl border border-zinc-800">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center font-black text-black">
              ZA
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black truncate">Zainal Abidin</p>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tighter">Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Content Area */}
      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
          {activeCategory === 'personalization' && (
            <>
              <SectionHeader title="Tampilan & Gaya" description="Sesuaikan estetika desktop CuanTok OS Anda" />
              <div className="grid gap-4">
                <SettingCard 
                  icon={<Moon size={20} />} 
                  label="Mode Gelap" 
                  description="Aktifkan tema gelap untuk kenyamanan mata"
                  action={<Toggle active={isDarkMode} onToggle={() => setIsDarkMode(!isDarkMode)} />}
                />
                <SettingCard 
                  icon={<Palette size={20} />} 
                  label="Warna Aksen" 
                  description="Pilih warna utama sistem"
                  action={
                    <div className="flex gap-2">
                      <div className="w-6 h-6 rounded-full bg-emerald-500 border-2 border-white/20 cursor-pointer" />
                      <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-transparent cursor-pointer" />
                      <div className="w-6 h-6 rounded-full bg-purple-500 border-2 border-transparent cursor-pointer" />
                    </div>
                  }
                />
                <SettingCard 
                  icon={<Monitor size={20} />} 
                  label="Wallpaper" 
                  description="Ganti latar belakang desktop"
                  action={<ChevronRight size={18} className="text-zinc-600" />}
                />
              </div>
            </>
          )}

          {activeCategory === 'system' && (
            <>
              <SectionHeader title="Performa Sistem" description="Kelola sumber daya dan notifikasi" />
              <div className="grid gap-4">
                <SettingCard 
                  icon={<Bell size={20} />} 
                  label="Notifikasi" 
                  description="Atur bagaimana aplikasi memberi tahu Anda"
                  action={<Toggle active={true} onToggle={() => {}} />}
                />
                <SettingCard 
                  icon={<Volume2 size={20} />} 
                  label="Suara" 
                  description="Volume sistem dan output audio"
                  action={<div className="w-32 h-1.5 bg-zinc-800 rounded-full overflow-hidden"><div className="w-3/4 h-full bg-emerald-500" /></div>}
                />
                <div className="grid grid-cols-2 gap-4">
                  <StatCard icon={<Cpu size={18} />} label="CPU Usage" value="12%" color="text-emerald-500" />
                  <StatCard icon={<HardDrive size={18} />} label="RAM Usage" value="2.4 GB" color="text-blue-500" />
                </div>
              </div>
            </>
          )}

          {activeCategory === 'network' && (
            <>
              <SectionHeader title="Konektivitas" description="Kelola koneksi internet dan bluetooth" />
              <div className="grid gap-4">
                <SettingCard 
                  icon={<Wifi size={20} />} 
                  label="Wi-Fi" 
                  description="Terhubung ke CuanTok_HighSpeed"
                  action={<span className="text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-md uppercase tracking-widest">Connected</span>}
                />
                <SettingCard 
                  icon={<Globe size={20} />} 
                  label="Proxy & VPN" 
                  description="Konfigurasi jaringan aman"
                  action={<ChevronRight size={18} className="text-zinc-600" />}
                />
              </div>
            </>
          )}

          {activeCategory === 'security' && (
            <>
              <SectionHeader title="Keamanan & Privasi" description="Lindungi data dan akun Anda" />
              <div className="grid gap-4">
                <SettingCard 
                  icon={<Lock size={20} />} 
                  label="Kata Sandi" 
                  description="Ubah metode login Anda"
                  action={<ChevronRight size={18} className="text-zinc-600" />}
                />
                <SettingCard 
                  icon={<Shield size={20} />} 
                  label="Firewall" 
                  description="Perlindungan sistem aktif"
                  action={<Toggle active={true} onToggle={() => {}} />}
                />
              </div>
            </>
          )}

          {activeCategory === 'about' && (
            <>
              <SectionHeader title="Tentang CuanTok OS" description="Informasi versi dan pengembang" />
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 flex flex-col items-center text-center space-y-4">
                <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-emerald-500/20 rotate-12">
                  <Zap size={40} className="text-black" fill="currentColor" />
                </div>
                <div>
                  <h3 className="text-2xl font-black tracking-tighter">CuanTok OS</h3>
                  <p className="text-zinc-500 font-bold text-xs uppercase tracking-widest">Version 1.0.0-beta</p>
                </div>
                <p className="text-sm text-zinc-400 max-w-sm">
                  Sistem operasi masa depan yang didukung oleh kecerdasan buatan untuk memaksimalkan produktivitas dan kreativitas Anda.
                </p>
                <div className="flex gap-4 pt-4">
                  <button className="px-6 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-xs font-black uppercase tracking-widest transition-all">Check Updates</button>
                  <button className="px-6 py-2 border border-zinc-800 hover:bg-white/5 rounded-xl text-xs font-black uppercase tracking-widest transition-all">License</button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

const SectionHeader: React.FC<{ title: string, description: string }> = ({ title, description }) => (
  <div className="space-y-1">
    <h2 className="text-2xl font-black tracking-tight">{title}</h2>
    <p className="text-sm text-zinc-500 font-medium">{description}</p>
  </div>
);

const SettingCard: React.FC<{ icon: React.ReactNode, label: string, description: string, action: React.ReactNode }> = ({ icon, label, description, action }) => (
  <div className="flex items-center justify-between p-5 bg-zinc-900/50 border border-zinc-800 rounded-2xl hover:bg-zinc-900 transition-all group">
    <div className="flex items-center gap-4">
      <div className="p-3 bg-zinc-800 rounded-xl text-zinc-400 group-hover:text-emerald-500 group-hover:bg-emerald-500/10 transition-all">
        {icon}
      </div>
      <div>
        <p className="font-bold text-sm">{label}</p>
        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight">{description}</p>
      </div>
    </div>
    <div className="flex items-center">
      {action}
    </div>
  </div>
);

const StatCard: React.FC<{ icon: React.ReactNode, label: string, value: string, color: string }> = ({ icon, label, value, color }) => (
  <div className="p-5 bg-zinc-900/50 border border-zinc-800 rounded-2xl space-y-3">
    <div className="flex items-center justify-between">
      <div className={`p-2 bg-zinc-800 rounded-lg ${color}`}>
        {icon}
      </div>
      <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Realtime</span>
    </div>
    <div>
      <p className="text-2xl font-black tracking-tighter">{value}</p>
      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{label}</p>
    </div>
  </div>
);

const Toggle: React.FC<{ active: boolean, onToggle: () => void }> = ({ active, onToggle }) => (
  <button 
    onClick={onToggle}
    className={`w-12 h-6 rounded-full p-1 transition-all duration-300 ${active ? 'bg-emerald-500' : 'bg-zinc-800'}`}
  >
    <div className={`w-4 h-4 bg-white rounded-full transition-all duration-300 transform ${active ? 'translate-x-6' : 'translate-x-0'}`} />
  </button>
);
