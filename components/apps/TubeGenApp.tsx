
import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Youtube, 
  Sparkles, 
  Lightbulb, 
  Type as TypeIcon, 
  Anchor, 
  ArrowRight, 
  Loader2, 
  Copy, 
  CheckCircle2,
  RefreshCw,
  Video
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface IdeaResult {
  angles: { title: string, description: string }[];
  titles: string[];
  hooks: string[];
}

const STORAGE_KEY = 'tubegen_result_v1';

export const TubeGenApp: React.FC = () => {
  const [theme, setTheme] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<IdeaResult | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse TubeGen result', e);
      }
    }
    return null;
  });
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const generateIdeas = async () => {
    if (!theme.trim() || isLoading) return;

    setIsLoading(true);
    setResult(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate unique YouTube video ideas for the theme: "${theme}". 
        Provide 3 unique angles, 5 catchy titles, and 3 strong hooks. 
        Respond in Indonesian.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              angles: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING }
                  },
                  required: ["title", "description"]
                }
              },
              titles: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              hooks: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["angles", "titles", "hooks"]
          }
        }
      });

      const data = JSON.parse(response.text || '{}');
      setResult(data);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error(error);
      alert('Gagal menghasilkan ide. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-[#0F0F0F] text-white font-sans overflow-hidden">
      {/* Header */}
      <header className="p-6 border-b border-white/10 flex items-center justify-between bg-[#0F0F0F]/80 backdrop-blur-xl sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-red-600 p-2 rounded-lg shadow-lg shadow-red-600/20">
            <Youtube size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight uppercase italic">TubeGen <span className="text-red-600">AI</span></h1>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Viral Content Architect</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Gemini Engine Active</span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        <div className="max-w-4xl mx-auto space-y-10">
          {/* Input Section */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-zinc-400 mb-2">
                <Lightbulb size={16} />
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">Apa tema videomu?</span>
            </div>
            <div className="flex gap-3">
              <input 
                type="text" 
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && generateIdeas()}
                placeholder="Contoh: 'Review Gadget', 'Vlog Masak', 'Tutorial Coding'..."
                className="flex-1 bg-white/5 border-2 border-white/10 rounded-2xl px-6 py-4 text-lg outline-none focus:border-red-600 transition-all font-bold placeholder:text-zinc-700"
              />
              <button 
                onClick={generateIdeas}
                disabled={!theme.trim() || isLoading}
                className="px-8 bg-red-600 hover:bg-red-700 disabled:bg-zinc-800 disabled:text-zinc-500 rounded-2xl font-black uppercase tracking-widest transition-all active:scale-95 flex items-center gap-3 shadow-xl shadow-red-600/20"
              >
                {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={20} />}
                Generate
              </button>
            </div>
          </section>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="py-20 flex flex-col items-center justify-center space-y-6"
              >
                <div className="relative">
                    <div className="absolute inset-0 bg-red-600/20 blur-3xl animate-pulse" />
                    <Loader2 size={64} className="text-red-600 animate-spin relative z-10" />
                </div>
                <div className="text-center">
                    <h3 className="text-xl font-black uppercase italic tracking-tighter">Menganalisis Tren...</h3>
                    <p className="text-sm text-zinc-500 font-medium">Gemini sedang merancang strategi retensi tinggi untukmu.</p>
                </div>
              </motion.div>
            ) : result ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-12 pb-20"
              >
                {/* Angles Section */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                    <div className="p-2 bg-indigo-600/20 rounded-lg text-indigo-400">
                        <Video size={20} />
                    </div>
                    <h2 className="text-lg font-black uppercase tracking-tight">Sudut Pandang Unik (Angles)</h2>
                  </div>
                  <div className="grid md:grid-cols-3 gap-6">
                    {result.angles.map((angle, i) => (
                      <div key={i} className="bg-white/5 border border-white/10 p-6 rounded-3xl hover:border-indigo-500/50 transition-all group relative overflow-hidden">
                        <div className="absolute -right-4 -top-4 text-6xl font-black text-white/5 group-hover:text-indigo-500/10 transition-colors">0{i+1}</div>
                        <h3 className="font-black text-sm uppercase mb-3 text-indigo-400">{angle.title}</h3>
                        <p className="text-xs text-zinc-400 leading-relaxed">{angle.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Titles Section */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                    <div className="p-2 bg-emerald-600/20 rounded-lg text-emerald-400">
                        <TypeIcon size={20} />
                    </div>
                    <h2 className="text-lg font-black uppercase tracking-tight">Judul Klik-Bait (High CTR)</h2>
                  </div>
                  <div className="space-y-3">
                    {result.titles.map((title, i) => (
                      <div key={i} className="flex items-center justify-between bg-white/5 border border-white/10 p-4 rounded-2xl hover:bg-white/10 transition-all group">
                        <span className="font-bold text-sm">{title}</span>
                        <button 
                          onClick={() => copyToClipboard(title)}
                          className="p-2 text-zinc-500 hover:text-white transition-colors"
                        >
                          {copiedText === title ? <CheckCircle2 size={18} className="text-emerald-500" /> : <Copy size={18} />}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hooks Section */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                    <div className="p-2 bg-red-600/20 rounded-lg text-red-400">
                        <Anchor size={20} />
                    </div>
                    <h2 className="text-lg font-black uppercase tracking-tight">Pembuka Kuat (Retention Hooks)</h2>
                  </div>
                  <div className="space-y-4">
                    {result.hooks.map((hook, i) => (
                      <div key={i} className="bg-zinc-900 border-l-4 border-red-600 p-6 rounded-r-3xl relative group">
                        <p className="text-sm italic text-zinc-300 leading-relaxed">"{hook}"</p>
                        <button 
                          onClick={() => copyToClipboard(hook)}
                          className="absolute top-4 right-4 p-2 opacity-0 group-hover:opacity-100 transition-opacity text-zinc-500 hover:text-white"
                        >
                          {copiedText === hook ? <CheckCircle2 size={18} className="text-emerald-500" /> : <Copy size={18} />}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-center pt-10">
                    <button 
                        onClick={generateIdeas}
                        className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest"
                    >
                        <RefreshCw size={14} /> Generate Ulang
                    </button>
                </div>
              </motion.div>
            ) : (
              <div className="py-20 flex flex-col items-center justify-center opacity-20 grayscale">
                <Youtube size={120} />
                <p className="mt-6 font-black uppercase tracking-[0.3em] text-xs">Siap Meledakkan Channelmu?</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
