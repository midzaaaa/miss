import React, { useState } from 'react';
import { Mail, MailOpen, Heart, MessageSquareHeart, Sparkles } from 'lucide-react';

interface PreloadedLetter {
  title: string;
  emoji: string;
  theme: string;
  content: string;
}

const LETTERS: PreloadedLetter[] = [
  {
    title: "Kangen Cia!",
    emoji: "🥺",
    theme: "Surat Kangen",
    content: "Hai Ciaa sayang... Hari ini rasa kangenku bener-bener gak bendung, makanya aku iseng buatin halaman penuh lily mekar ini khusus cuma buat kamu! Kamu lagi ngapain sekarang? Semoga kamu selalu tersenyum yaa disana. Ingat kalau ada seseorang yang selalu mikirin kamu dan kangen berat di sini... Akuu kangen kamuu ciaa! ❤️"
  },
  {
    title: "Mengapa Lily?",
    emoji: "🌸",
    theme: "Kenapa Bunga Lily?",
    content: "Lily putih melambangkan ketulusan dan keindahan yang murni, persis kayak senyuman kamu yang selalu bisa bikin hari-hariku jadi jauh lebih cerah! Setiap kelopak yang jatuh di buket ini adalah satu doa dan pelukan hangat yang kukirim lewat angin buat kamu. Cobain usap buketnya terus-menerus biar kelopaknya berhamburan yaa! ✨"
  },
  {
    title: "Teka-teki Imut",
    emoji: "🧐",
    theme: "Pantun Lucu",
    content: "Ada teka-teki kecil nih buat Cia:\n\n'Makan kentang dicampur mentega,\nBuket bunga lily untuk yang jelita.\nTau gak apa yang paling berharga?\n...Yaa senyumnya Cia yang tiada tara! 😝'\n\nSemoga harimu seru dan penuh tawa yaaa pacar terlucu sedunia!"
  }
];

export default function LoveLetter() {
  const [isOpen, setIsOpen] = useState(false);
  const [letterIndex, setLetterIndex] = useState(0);
  const [replies, setReplies] = useState<string[]>(() => {
    const saved = localStorage.getItem('cia_replies');
    return saved ? JSON.parse(saved) : ["Senang sekali, makasih yaa! 💕", "Aku juga kangen kamu! 🥰"];
  });
  const [newReply, setNewReply] = useState('');
  const [tapCount, setTapCount] = useState(0);

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReply.trim()) return;
    const updated = [...replies, newReply.trim()];
    setReplies(updated);
    localStorage.setItem('cia_replies', JSON.stringify(updated));
    setNewReply('');
    setTapCount(prev => prev + 1);
  };

  const currentLetter = LETTERS[letterIndex];

  return (
    <div id="surat-cinta" className="max-w-md mx-auto my-6">
      {/* Container Envelope with a soft floating bounce animation */}
      <div 
        className={`bg-white rounded-3xl p-6 border-2 border-pink-100 shadow-lg transition-all duration-500 overflow-hidden relative ${
          isOpen ? 'shadow-xl scale-100 ring-4 ring-pink-100/50' : 'hover:-translate-y-1 hover:shadow-xl cursor-pointer'
        }`}
        onClick={() => !isOpen && setIsOpen(true)}
      >
        {/* Cute stamp and ribbon wrap on outer envelope */}
        {!isOpen && (
          <div className="absolute top-3 right-3 bg-pink-100 text-pink-500 text-[10px] font-cute px-2.5 py-1 rounded-full border border-pink-200 uppercase tracking-widest animate-pulse">
            Sangat Rahasia 🤫
          </div>
        )}

        <div className="flex flex-col items-center">
          {/* Main Envelope Visual Icon */}
          <div className="mb-4 text-center">
            {isOpen ? (
              <div className="relative">
                <MailOpen className="w-14 h-14 text-pink-400 mx-auto animate-bounce [animation-duration:3s]" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500"></span>
                </span>
              </div>
            ) : (
              <div className="relative p-2 bg-pink-50 rounded-full">
                <Mail className="w-14 h-14 text-pink-400 mx-auto transition-transform hover:scale-110" />
              </div>
            )}
          </div>

          {!isOpen ? (
            <div className="text-center">
              <h3 className="font-cute font-bold text-pink-700 text-lg mb-1 flex items-center justify-center gap-1">
                Sampul Surat untuk Cia <Heart className="w-4 h-4 fill-pink-500 stroke-pink-500" />
              </h3>
              <p className="text-pink-500 text-xs px-4 mb-3">
                "Ada pesan kangen rahasia di dalam sini..."
              </p>
              <button 
                onClick={() => setIsOpen(true)}
                className="bg-pink-400 hover:bg-pink-500 text-white font-cute font-semibold py-1.5 px-6 rounded-full text-xs shadow-md shadow-pink-100 transform active:scale-95 transition-all"
              >
                Ketuk untuk Buka 💌
              </button>
            </div>
          ) : (
            <div className="w-full">
              {/* Envelope Letter Content */}
              <div className="border-b-2 border-dashed border-pink-100 pb-3 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs bg-pink-50 text-pink-600 px-3 py-1 rounded-full font-cute font-medium">
                    {currentLetter.theme} {currentLetter.emoji}
                  </span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsOpen(false);
                    }}
                    className="text-pink-400 hover:text-pink-600 text-xs font-cute border border-pink-100 px-2 py-0.5 rounded-full hover:bg-pink-50"
                  >
                    Tutup Surat 🔒
                  </button>
                </div>

                {/* Chapters list inside */}
                <div className="flex gap-1.5 overflow-x-auto py-1 mb-3 scrollbar-none">
                  {LETTERS.map((letObj, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        setLetterIndex(idx);
                      }}
                      className={`text-xs px-3 py-1.5 rounded-2xl shrink-0 font-cute transition-all ${
                        letterIndex === idx
                          ? 'bg-pink-400 text-white shadow-sm'
                          : 'bg-pink-50 text-pink-500 hover:bg-pink-100/70'
                      }`}
                    >
                      {letObj.emoji} {letObj.title}
                    </button>
                  ))}
                </div>

                {/* Letter Paper Page */}
                <div className="bg-pink-50/50 rounded-2xl p-4.5 border border-pink-100/50 shadow-inner relative">
                  <div className="absolute -top-1 right-2 animate-float-slow opacity-15">
                    <Heart className="w-16 h-16 text-pink-400 fill-pink-400" />
                  </div>
                  <p className="font-handwritten text-pink-800 text-xl leading-relaxed whitespace-pre-wrap select-text">
                    {currentLetter.content}
                  </p>
                  <p className="text-right font-signature text-pink-500 font-cute text-[11px] mt-4">
                    Tertanda, Seseorang yang sangat Kangen 💖
                  </p>
                </div>
              </div>

              {/* Polaroids Section */}
              <div className="mb-4">
                <span className="text-[10px] uppercase tracking-wider font-bold text-pink-400 block mb-2">
                  📸 Galeri Polaroid Kenangan
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-2 rounded-xl border border-pink-100 shadow-sm rotate-[-2deg] hover:rotate-0 transition-transform duration-300">
                    <img 
                      src="https://picsum.photos/seed/cia_sunset/300/300" 
                      alt="Cia Sunset Place" 
                      className="w-full h-24 object-cover rounded-lg mb-1.5"
                      referrerPolicy="no-referrer"
                    />
                    <p className="font-handwritten text-center text-pink-600 text-xs">Tempat Manis 🌅</p>
                  </div>
                  <div className="bg-white p-2 rounded-xl border border-pink-100 shadow-sm rotate-[3deg] hover:rotate-0 transition-transform duration-300">
                    <img 
                      src="https://picsum.photos/seed/lily_cute/300/300" 
                      alt="Pure Lily flower close" 
                      className="w-full h-24 object-cover rounded-lg mb-1.5"
                      referrerPolicy="no-referrer"
                    />
                    <p className="font-handwritten text-center text-pink-600 text-xs">Lily Kesayangan 🌸</p>
                  </div>
                </div>
              </div>

              {/* Replies Log */}
              <div className="bg-pink-50/20 rounded-2xl p-3 border border-pink-100/60 mb-4">
                <span className="text-[10px] text-pink-400 font-semibold uppercase tracking-wider flex items-center gap-1 mb-2">
                  <MessageSquareHeart className="w-3 h-3 text-pink-400" /> Balasan Cia di Browser Ini ({replies.length}):
                </span>
                <div className="max-h-24 overflow-y-auto space-y-1.5 pr-1">
                  {replies.map((reply, rIdx) => (
                    <div key={rIdx} className="bg-white/80 border border-pink-100/50 p-2 rounded-xl text-xs text-pink-700 flex items-start gap-1 justify-between shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                      <span className="break-all">{reply}</span>
                      <Heart className="w-2.5 h-2.5 fill-pink-400 text-pink-400 shrink-0 mt-0.5" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Post a Reply form */}
              <form onSubmit={handleSendReply} className="flex gap-1.5">
                <input
                  type="text"
                  value={newReply}
                  onChange={(e) => setNewReply(e.target.value)}
                  placeholder="Kirim respon lucu balik disini..."
                  className="bg-white/95 border-2 border-pink-100 rounded-full px-4 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent text-pink-700 placeholder-pink-300 flex-1 transition-all"
                />
                <button
                  type="submit"
                  className="bg-gradient-to-r from-pink-400 to-pink-500 hover:from-pink-500 hover:to-pink-600 text-white font-cute font-semibold px-4 py-1.5 rounded-full text-xs shadow-sm hover:shadow active:scale-95 transition-all text-center flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Kirim</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
