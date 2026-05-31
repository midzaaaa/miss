import { useState, useEffect, useRef } from 'react';
import { Music, Volume2, VolumeX, Sparkles, AlertCircle } from 'lucide-react';

interface Note {
  freq: number;
  duration: number;
  time: number;
}

// Romantic and soothing lullaby chord progressions (frequencies in Hz)
// C major or G major sweet pentatoni scales for music box vibe
const DREAMS_MELODY: Note[] = [
  // Intro / Phrase 1
  { freq: 523.25, duration: 0.6, time: 0 },   // C5
  { freq: 659.25, duration: 0.6, time: 0.6 }, // E5
  { freq: 783.99, duration: 0.6, time: 1.2 }, // G5
  { freq: 987.77, duration: 0.8, time: 1.8 }, // B5
  { freq: 1046.50, duration: 1.2, time: 2.4 }, // C6
  
  { freq: 587.33, duration: 0.6, time: 3.6 }, // D5
  { freq: 698.46, duration: 0.6, time: 4.2 }, // F5
  { freq: 880.00, duration: 0.6, time: 4.8 }, // A5
  { freq: 1174.66, duration: 0.8, time: 5.4 }, // D6
  { freq: 1318.51, duration: 1.2, time: 6.0 }, // E6

  // Phrase 2
  { freq: 783.99, duration: 0.6, time: 7.2 }, // G5
  { freq: 987.77, duration: 0.6, time: 7.8 }, // B5
  { freq: 1174.66, duration: 0.6, time: 8.4 }, // D6
  { freq: 1318.51, duration: 0.8, time: 9.0 }, // E6
  { freq: 1046.50, duration: 1.2, time: 9.6 }, // C6

  { freq: 880.00, duration: 0.6, time: 10.8 }, // A5
  { freq: 698.46, duration: 0.6, time: 11.4 }, // F5
  { freq: 659.25, duration: 0.6, time: 12.0 }, // E5
  { freq: 523.25, duration: 0.8, time: 12.6 }, // C5
  { freq: 587.33, duration: 1.5, time: 13.2 }, // D5
  
  // Tag
  { freq: 783.99, duration: 0.8, time: 15.0 }, // G5
  { freq: 987.77, duration: 0.8, time: 15.8 }, // B5
  { freq: 1318.51, duration: 1.5, time: 16.6 }, // E6
];

export default function MusicSynthesizer({ onSoundPlayed }: { onSoundPlayed?: (freq: number) => void }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const melodyStartTimeRef = useRef<number>(0);
  const activeNodesRef = useRef<AudioNode[]>([]);
  const [currentNoteIndex, setCurrentNoteIndex] = useState(-1);

  // Initialize Audio Context on demand
  const initAudio = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      setAudioError(false);
    } catch (e) {
      console.error("Audio API error", e);
      setAudioError(true);
    }
  };

  // Safe chime synthesis function
  const playSynthesizedChime = (freq: number, duration: number = 1.0) => {
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state === 'suspended') return;

    // Create node graph
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    // Soft music-box style sine wave mixed with a little triangle for warmth
    osc.type = Math.random() > 0.4 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    // Warm filter to make it sound vintage like a music box
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, ctx.currentTime);

    // Fade out volume envelope (Attack, Decay, Sustain, Release)
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    // instant attack
    gainNode.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 0.05);
    // slow decay / release
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    // Connecting nodes
    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Start & Stop
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);

    // Track active nodes to clean up
    activeNodesRef.current.push(osc, gainNode, filter);

    if (onSoundPlayed) {
      onSoundPlayed(freq);
    }
  };

  // Play a random happy note on demand
  const triggerManualChime = (index: number) => {
    // Pentatonic scale G major: G4, A4, B4, D5, E5, G5, A5, B5, D6, E6
    const pentatonic = [392.00, 440.00, 493.88, 587.33, 659.25, 783.99, 880.00, 987.77, 1174.66, 1318.51];
    const freq = pentatonic[index % pentatonic.length];
    playSynthesizedChime(freq, 1.5);
  };

  // Background loop sequencer
  const playMelodyLoop = () => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    melodyStartTimeRef.current = ctx.currentTime;
    
    // Schedule all notes
    DREAMS_MELODY.forEach((note, index) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const delay = ctx.createDelay();
      const delayGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, melodyStartTimeRef.current + note.time);

      gainNode.gain.setValueAtTime(0, melodyStartTimeRef.current + note.time);
      gainNode.gain.linearRampToValueAtTime(0.18, melodyStartTimeRef.current + note.time + 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.001, melodyStartTimeRef.current + note.time + note.duration);

      // Create a dreamy music box echo effect
      delay.delayTime.setValueAtTime(0.2, melodyStartTimeRef.current + note.time);
      delayGain.gain.setValueAtTime(0.06, melodyStartTimeRef.current + note.time);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      // Connect delay
      gainNode.connect(delay);
      delay.connect(delayGain);
      delayGain.connect(ctx.destination);

      // Record visualizer notes
      const stateTimer = window.setTimeout(() => {
        if (isPlaying) {
          setCurrentNoteIndex(index);
          if (onSoundPlayed) onSoundPlayed(note.freq);
        }
      }, note.time * 1000);

      osc.start(melodyStartTimeRef.current + note.time);
      osc.stop(melodyStartTimeRef.current + note.time + note.duration + 0.5);

      activeNodesRef.current.push(osc, gainNode);
    });

    // Schedule next cycle
    const loopDuration = DREAMS_MELODY[DREAMS_MELODY.length - 1].time + 3;
    timerRef.current = window.setTimeout(() => {
      if (isPlaying) {
        playMelodyLoop();
      }
    }, loopDuration * 1000);
  };

  const stopMelody = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    // Simple state reset
    setCurrentNoteIndex(-1);
  };

  useEffect(() => {
    if (isPlaying) {
      initAudio();
      // wait a tiny bit to make sure ctx is operational
      setTimeout(() => {
        playMelodyLoop();
      }, 100);
    } else {
      stopMelody();
    }

    return () => {
      stopMelody();
    };
  }, [isPlaying]);

  const togglePlay = () => {
    initAudio();
    setIsPlaying(!isPlaying);
  };

  const manualChimesLabels = ["🎵 Do", "🌸 Re", "✨ Mi", "🌱 Sol", "🎀 La", "🎈 Do*", "💖 Re*", "🌟 Mi*"];

  return (
    <div id="kotak-musik" className="bg-pink-50/90 backdrop-blur-md p-4 rounded-3xl border-2 border-pink-200/50 shadow-md transition-all duration-300 max-w-sm mx-auto">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-full ${isPlaying ? 'bg-pink-200/50 animate-spin [animation-duration:8s]' : 'bg-pink-100'}`}>
            <Music className="w-5 h-5 text-pink-500" />
          </div>
          <div>
            <h3 className="font-cute font-semibold text-pink-700 text-sm">Kotak Musik Lullaby</h3>
            <p className="text-[10px] text-pink-400">Mainkan nada manis untuk Cia</p>
          </div>
        </div>

        <button
          onClick={togglePlay}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm transition-all transform hover:scale-105 active:scale-95 duration-200 ${
            isPlaying 
              ? 'bg-pink-500 text-white hover:bg-pink-600' 
              : 'bg-white text-pink-500 hover:bg-pink-50 border border-pink-100'
          }`}
        >
          {isPlaying ? (
            <>
              <Volume2 className="w-3.5 h-3.5" />
              <span>Matikan</span>
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5" />
              <span>Mainkan</span>
            </>
          )}
        </button>
      </div>

      {audioError && (
        <div className="flex items-start gap-1 p-2 bg-yellow-50 rounded-xl border border-yellow-200 text-[10px] text-yellow-600 mb-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-yellow-500 mt-0.5" />
          <span>Klik tombol untuk memicu audio browser yang aman.</span>
        </div>
      )}

      {/* Visualizer notes */}
      <div className="h-4 flex items-center justify-center gap-1.5 mb-2.5 overflow-hidden">
        {isPlaying ? (
          Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="w-1 bg-pink-400 rounded-full transition-all duration-300"
              style={{
                height: `${Math.max(4, Math.sin(Date.now() / 150 + i) * 16)}px`,
                opacity: currentNoteIndex === i % DREAMS_MELODY.length ? 1 : 0.6
              }}
            />
          ))
        ) : (
          <span className="text-[10px] text-pink-400/80 flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" /> Ketuk mainkan untuk musik latar manis
          </span>
        )}
      </div>

      {/* Manual chime triggers (Cute mini-piano!) */}
      <div>
        <div className="text-[10px] font-cute text-pink-600 mb-1 flex items-center gap-1">
          <span>🎹 Coba Ketuk Genta Nada:</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {manualChimesLabels.map((label, idx) => (
            <button
              key={idx}
              onClick={() => triggerManualChime(idx)}
              className="bg-white hover:bg-pink-100 text-[10px] font-cute font-medium text-pink-600 py-2.5 px-1 rounded-2xl shadow-sm border border-pink-100 transition-all hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 duration-150 flex flex-col items-center gap-1 group"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-pink-300 group-hover:bg-pink-400 scale-90 group-hover:scale-100 transition-all" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
