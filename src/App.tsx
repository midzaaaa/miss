/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Heart, Sparkles, Smile, MessageSquare, Flame } from 'lucide-react';
import BouquetCanvas from './components/BouquetCanvas';
import LoveLetter from './components/LoveLetter';
import MusicSynthesizer from './components/MusicSynthesizer';

export default function App() {
  const [kangenScore, setKangenScore] = useState(() => {
    const saved = localStorage.getItem('cia_kangen_score');
    return saved ? parseInt(saved, 10) : 9999;
  });
  
  const [showConfetti, setShowConfetti] = useState(false);

  // Play a soft high-fidelity bell synthesizer sound completely on-the-fly
  const playAmbientChime = (freq: number) => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;
      const ctx = new AudioCtxClass();
      
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.04);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) {
      // Browser safety blocks un-interacted contexts
    }
  };

  const increaseKangen = () => {
    const next = kangenScore + Math.floor(Math.random() * 15) + 5;
    setKangenScore(next);
    localStorage.setItem('cia_kangen_score', next.toString());
    playAmbientChime(1046.50); // C6 sweet tone
    
    // Simple visual heart burst
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 600);
  };

  return (
    <div id="app-root" className="min-h-screen bg-[#FFF0F6] py-8 px-4 sm:px-6 md:px-8 flex flex-col items-center justify-between font-sans overflow-x-hidden selection:bg-[#FF85A1]/20 selection:text-[#FF85A1]">
      
      {/* Decorative Floating Sparkles */}
      <div className="absolute top-4 left-6 animate-float-slow opacity-40 text-[#FF85A1] pointer-events-none">
        <Sparkles className="w-10 h-10" />
      </div>
      <div className="absolute top-36 right-8 animate-float-medium opacity-35 text-amber-400 pointer-events-none">
        <Sparkles className="w-8 h-8" />
      </div>

      {/* Main Container */}
      <main className="w-full max-w-6xl flex-1 flex flex-col gap-6 z-10">
        
        {/* BENTO BLOCK 1: Title Header Card (Spans full 12 cols on large screens) */}
        <section className="bg-white rounded-[32px] p-6 border-2 border-[#FF85A1]/12 shadow-[0_4px_24px_rgba(255,133,161,0.06)] text-center relative overflow-hidden transition-all duration-300 hover:shadow-[0_10px_35px_rgba(255,133,161,0.1)] hover:border-[#FF85A1]/25">
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-pink-300 via-[#FF85A1] to-rose-300" />
          
          <div className="inline-flex items-center gap-1.5 bg-[#FFF0F6] px-4 py-1 rounded-full border border-[#FF85A1]/20 shadow-[0_2px_8px_rgba(244,63,94,0.03)] mb-4">
            <span className="text-[10px] uppercase font-cute font-bold tracking-wider text-[#FF85A1] flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-[#FF85A1] animate-pulse" />
              Untuk Pacar Ter-Sabar &amp; Ter-Lucu: Cia
            </span>
          </div>

          <h1 className="font-cute font-bold text-[#FF85A1] tracking-tight text-3xl sm:text-5xl text-center leading-normal mb-2 relative">
            <span className="font-elegant text-pink-400 text-4xl block font-normal tracking-wide [line-height:1.15] mb-1">
              haloo kesayangan...
            </span>
            akuu kangen kamuu ciaa
            <span className="inline-block relative ml-2">
              <Heart className="w-8 h-8 text-[#FF85A1] fill-[#FF85A1] inline-block align-middle animate-pulse-slow" />
              {showConfetti && (
                <span className="absolute -top-6 -left-6 text-2xl animate-bounce">💖</span>
              )}
            </span>
          </h1>
          
          <p className="font-cute text-pink-400 text-xs mt-1.5 font-medium italic">
            "Semesta tahu betapa manisnya senyumanmu setiap hari..."
          </p>
        </section>

        {/* BENTO GRID: 12-Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 w-full">
          
          {/* BENTO CARD 2: Buket Lily Interaktif (Spans 12 columns on mobile, 7 on desktop) */}
          <section className="col-span-12 lg:col-span-7 bg-white rounded-[32px] p-6 border-2 border-[#FF85A1]/12 shadow-[0_4px_24px_rgba(255,133,161,0.06)] transition-all duration-300 hover:shadow-[0_10px_35px_rgba(255,133,161,0.12)] hover:border-[#FF85A1]/25 flex flex-col justify-between">
            <div className="mb-4">
              <span className="text-[11px] uppercase tracking-wider font-bold text-[#FF85A1] bg-[#FFF0F6] px-3 py-1 rounded-full inline-block font-cute">
                🔮 Buket Bunga Lily Mekar
              </span>
            </div>
            
            <div className="flex-1 flex flex-col items-center">
              <BouquetCanvas onFlowerChime={playAmbientChime} />
            </div>
          </section>

          {/* RIGHT SIDE VERTICAL STACK (Spans 5 columns on desktop) */}
          <div className="col-span-12 lg:col-span-5 flex flex-col gap-5">
            
            {/* BENTO CARD 3: Kadar Kangen Meter */}
            <section className="bg-white rounded-[32px] p-6 border-2 border-[#FF85A1]/12 shadow-[0_4px_24px_rgba(255,133,161,0.06)] transition-all duration-300 hover:shadow-[0_10px_35px_rgba(255,133,161,0.12)] hover:border-[#FF85A1]/25 text-center flex flex-col justify-between gap-4">
              <div className="text-left flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#FF85A1] bg-[#FFF0F6] px-3 py-1 rounded-full inline-block font-cute">
                  🔥 Kangen Meter
                </span>
                <Flame className="w-5 h-5 text-orange-500 fill-orange-200 animate-bounce" />
              </div>

              <div className="bg-[#FFF0F6] border border-[#FF85A1]/20 py-4 px-6 rounded-3xl w-full my-1">
                <span className="text-[10px] text-[#FF85A1] font-bold block uppercase tracking-widest mb-1.5 font-cute">Kadar Rindu Hari Ini:</span>
                <span className="font-sans font-extrabold text-[#FF85A1] text-4xl tracking-wider select-all">
                  {kangenScore.toLocaleString()} %
                </span>
                <span className="text-[10px] text-pink-400 font-semibold block mt-1">Melebihi batas maksimal semesta! ✨</span>
              </div>

              <p className="text-[11px] text-[#4A4A4A] leading-relaxed">
                Setiap kali Cia ketuk tombol hati di bawah, persentase kangen ini bakalan naik makin tak terhingga!
              </p>

              <button
                onClick={increaseKangen}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-[#FF85A1] to-rose-400 hover:from-pink-500 hover:to-rose-500 active:scale-95 text-white font-cute font-bold text-xs rounded-2xl shadow-md shadow-[#FF85A1]/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Heart className="w-4 h-4 fill-white" />
                <span>Ketuk Tambah Kangen! 💕</span>
              </button>
            </section>

            {/* BENTO CARD 4: Kotak Musik Sequencer */}
            <section className="bg-white rounded-[32px] p-5 border-2 border-[#FF85A1]/12 shadow-[0_4px_24px_rgba(255,133,161,0.06)] transition-all duration-300 hover:shadow-[0_10px_35px_rgba(255,133,161,0.12)] hover:border-[#FF85A1]/25">
              <div className="mb-3">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#FF85A1] bg-[#FFF0F6] px-3 py-1 rounded-full inline-block font-cute">
                  🎵 Kotak Musik Retro
                </span>
              </div>
              <MusicSynthesizer onSoundPlayed={playAmbientChime} />
            </section>

          </div>

          {/* LOWER ROW CELLS (Spans 12 columns horizontally total) */}
          
          {/* BENTO CARD 5: Surat Cinta (Spans 12 cols on mobile, 7 on desktop) */}
          <section className="col-span-12 lg:col-span-7 bg-white rounded-[32px] p-6 border-2 border-[#FF85A1]/12 shadow-[0_4px_24px_rgba(255,133,161,0.06)] transition-all duration-300 hover:shadow-[0_10px_35px_rgba(255,133,161,0.12)] hover:border-[#FF85A1]/25">
            <div className="mb-4">
              <span className="text-[11px] uppercase tracking-wider font-bold text-[#FF85A1] bg-[#FFF0F6] px-3 py-1 rounded-full inline-block font-cute">
                💌 Kotak Pesan Rahasia
              </span>
            </div>
            
            <LoveLetter />
          </section>

          {/* BENTO CARD 6: Trivia & Why Lily (Spans 12 cols on mobile, 5 on desktop) */}
          <section className="col-span-12 lg:col-span-5 bg-white rounded-[32px] p-6 border-2 border-[#FF85A1]/12 shadow-[0_4px_24px_rgba(255,133,161,0.06)] transition-all duration-300 hover:shadow-[0_10px_35px_rgba(255,133,161,0.12)] hover:border-[#FF85A1]/25 flex flex-col justify-between gap-4">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#FF85A1] bg-[#FFF0F6] px-3 py-1 rounded-full inline-block font-cute">
                  ℹ️ Kenapa Bunga Lily?
                </span>
                <span className="text-xs font-cute text-pink-400 font-bold">Waktu Rindu: 24/7 ⏰</span>
              </div>
              <p className="text-sm font-semibold text-[#4A4A4A]/90 leading-relaxed font-cute pl-1">
                "Karena kamu setulus warna putihnya lily dan seharum aroma bunganya yang menenangkan hati."
              </p>
            </div>

            <div className="border-t border-dashed border-[#FF85A1]/20 pt-4">
              <h4 className="font-cute font-bold text-[#FF85A1] text-xs mb-3 flex items-center gap-1.5">
                <Smile className="w-3.5 h-3.5 text-[#FF85A1]" /> 3 Hal Lucu yang Bikin Kangen Cia:
              </h4>
              <ul className="space-y-2.5 text-[11px] text-[#4A4A4A] font-medium font-sans">
                <li className="bg-[#FFF0F6] p-3 rounded-2xl border border-[#FF85A1]/10 flex items-start gap-2.5 shadow-[0_1px_4px_rgba(255,133,161,0.02)] transition-transform hover:-translate-y-0.5 duration-200">
                  <span className="text-base shrink-0">😴</span>
                  <span className="leading-normal">Kalimat-kalimat manjamu pas baru bangun tidur yang gemesin setengah mati.</span>
                </li>
                <li className="bg-[#FFF0F6] p-3 rounded-2xl border border-[#FF85A1]/10 flex items-start gap-2.5 shadow-[0_1px_4px_rgba(255,133,161,0.02)] transition-transform hover:-translate-y-0.5 duration-200">
                  <span className="text-base shrink-0">🥗</span>
                  <span className="leading-normal">Wajah seriusmu pas milih menu makanan padahal akhirnya milih mie instan juga.</span>
                </li>
                <li className="bg-[#FFF0F6] p-3 rounded-2xl border border-[#FF85A1]/10 flex items-start gap-2.5 shadow-[0_1px_4px_rgba(255,133,161,0.02)] transition-transform hover:-translate-y-0.5 duration-200">
                  <span className="text-base shrink-0">🌸</span>
                  <span className="leading-normal">Ketawamu yang khas yang langsung bisa menghapus semua capekku seketika.</span>
                </li>
              </ul>
            </div>
          </section>

        </div>

      </main>

      {/* FOOTER */}
      <footer className="w-full max-w-md text-center py-6 mt-8 border-t border-dashed border-[#FF85A1]/30 z-10 font-cute">
        <div className="flex justify-center gap-1 text-[#FF85A1] text-xs items-center mb-1 font-semibold">
          <span>Dibuat dengan segenap cinta</span>
          <Heart className="w-3.5 h-3.5 fill-[#FF85A1] stroke-[#FF85A1]" />
          <span>khusus untuk Cia</span>
        </div>
        <p className="text-[10px] text-[#FF85A1]/70">
          Ulang tahun mekar lily - 2026 
        </p>
      </footer>
    </div>
  );
}
