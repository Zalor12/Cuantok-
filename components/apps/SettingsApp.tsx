
import React from 'react';
import { Settings, Palette, Monitor, Shield, Info, Bell, Moon, Sun } from 'lucide-react';

export const SettingsApp: React.FC = () => {
  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-100 font-sans">
      <header className="p-6 border-b border-zinc-800">
        <h1 className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3">
          <Settings className="text-zinc-500" /> Pengaturan
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        <section className="space-y-4">
          <h2 className="text-xs font-black text-zinc-500 uppercase tracking-widest">Personalisasi</h2>
          <div className="grid gap-3">
            <SettingItem icon={<Palette size={18} />} label="Tema & Warna" description="Ubah tampilan sistem" />
            <SettingItem icon={<Monitor size={18} />} label="Wallpaper" description="Ganti latar belakang desktop" />
            <SettingItem icon={<Moon size={18} />} label="Mode Gelap" description="Aktifkan mode malam otomatis" toggle />
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xs font-black text-zinc-500 uppercase tracking-widest">Sistem</h2>
          <div className="grid gap-3">
            <SettingItem icon={<Bell size={18} />} label="Notifikasi" description="Kelola pemberitahuan aplikasi" />
            <SettingItem icon={<Shield size={18} />} label="Keamanan" description="Kata sandi & privasi" />
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xs font-black text-zinc-500 uppercase tracking-widest">Tentang</h2>
          <div className="grid gap-3">
            <SettingItem icon={<Info size={18} />} label="Informasi Sistem" description="CuanTok OS v1.0.0" />
          </div>
        </section>
      </div>
    </div>
  );
};

const SettingItem: React.FC<{ icon: React.ReactNode, label: string, description: string, toggle?: boolean }> = ({ icon, label, description, toggle }) => {
  return (
    <div className="flex items-center justify-between p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl hover:bg-zinc-900 transition-all cursor-pointer group">
      <div className="flex items-center gap-4">
        <div className="p-2.5 bg-zinc-800 rounded-xl text-zinc-400 group-hover:text-white transition-colors">
          {icon}
        </div>
        <div>
          <p className="font-bold text-sm">{label}</p>
          <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-tight">{description}</p>
        </div>
      </div>
      {toggle ? (
        <div className="w-10 h-5 bg-emerald-500 rounded-full relative">
          <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div>
        </div>
      ) : (
        <div className="text-zinc-600">
          <Info size={16} />
        </div>
      )}
    </div>
  );
};
