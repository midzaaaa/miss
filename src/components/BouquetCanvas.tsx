import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Trash2, Heart, RefreshCw, Layers } from 'lucide-react';
import { Petal, Sparkle, WaterDrop, WrappingColor } from '../types';

// Palette of wrap papers for the bouquet custom paper
const WRAPPING_PAPERS: WrappingColor[] = [
  { id: 'pink', name: 'Pastel Pink 🌸', primary: '#fbcfe8', secondary: '#f472b6', ribbon: '#db2777', text: 'text-pink-600' },
  { id: 'cream', name: 'Creamy Vanilla 🍦', primary: '#fef3c7', secondary: '#f59e0b', ribbon: '#b45309', text: 'text-amber-700' },
  { id: 'lavender', name: 'Soft Lavender 🪻', primary: '#e9d5ff', secondary: '#c084fc', ribbon: '#7e22ce', text: 'text-purple-600' },
  { id: 'sky', name: 'Sky Sweet Blue 💎', primary: '#bae6fd', secondary: '#38bdf8', ribbon: '#0369a1', text: 'text-sky-600' },
  { id: 'mint', name: 'Mint Meadow 🍃', primary: '#ccfbf1', secondary: '#2dd4bf', ribbon: '#0f766e', text: 'text-teal-700' }
];

interface BouquetProps {
  onFlowerChime: (freq: number) => void;
}

export default function BouquetCanvas({ onFlowerChime }: BouquetProps) {
  // Bouquet settings
  const [selectedWrap, setSelectedWrap] = useState<WrappingColor>(WRAPPING_PAPERS[0]);
  const [bloomScale, setBloomScale] = useState(1);
  const [bloomMeter, setBloomMeter] = useState(60); // index of bloom percentage 0-100
  const [waterCount, setWaterCount] = useState(0);
  const [hugCount, setHugCount] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Canvas structures
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const petalsRef = useRef<Petal[]>([]);
  const sparklesRef = useRef<Sparkle[]>([]);
  const waterDropsRef = useRef<WaterDrop[]>([]);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Track active interactive items
  const [activeFlower, setActiveFlower] = useState<number | null>(null);

  // Initialize and resize canvas
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    // Trigger initial load safety checks
    setTimeout(handleResize, 200);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Main Canvas game-loop physics (runs at 60fps)
  useEffect(() => {
    let animationFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Update & Draw Water Drops (falling down, blue/cyan drops)
      const currentWater = waterDropsRef.current;
      for (let i = currentWater.length - 1; i >= 0; i--) {
        const d = currentWater[i];
        d.y += d.speedY;
        d.x += d.speedX;
        d.opacity -= 0.008;

        if (d.y > canvas.height || d.opacity <= 0) {
          currentWater.splice(i, 1);
          continue;
        }

        ctx.fillStyle = `rgba(56, 189, 248, ${d.opacity})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fill();

        // Little splash particle on floor
        if (d.y >= canvas.height - 20 && Math.random() > 0.8) {
          sparklesRef.current.push({
            id: Math.random().toString(),
            x: d.x,
            y: d.y,
            size: d.size * 0.8,
            speedX: (Math.random() - 0.5) * 4,
            speedY: -Math.random() * 3,
            color: '#38bdf8',
            opacity: 0.8,
            scale: 1
          });
        }
      }

      // 2. Update & Draw Sparkles / Hearts (rising upward with spin)
      const currentSparkles = sparklesRef.current;
      for (let i = currentSparkles.length - 1; i >= 0; i--) {
        const s = currentSparkles[i];
        s.y += s.speedY;
        s.x += s.speedX;
        s.opacity -= 0.012;
        s.scale *= 0.98;

        if (s.opacity <= 0 || s.scale < 0.1) {
          currentSparkles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.globalAlpha = s.opacity;

        if (s.emoji) {
          // Draw Emojis (Hearts, Stars, Hug elements)
          ctx.font = `${s.size * 2}px Fredoka`;
          ctx.fillText(s.emoji, -s.size, s.size);
        } else {
          // Draw geometric stars or round circles
          ctx.fillStyle = s.color;
          ctx.beginPath();
          // Draw star shape manually
          const spikes = 5;
          const outerRadius = s.size * s.scale * 2.5;
          const innerRadius = s.size * s.scale * 1.2;
          let rot = (Math.PI / 2) * 3;
          let x = 0;
          let y = 0;
          const step = Math.PI / spikes;

          ctx.moveTo(0, -outerRadius);
          for (let k = 0; k < spikes; k++) {
            x = Math.cos(rot) * outerRadius;
            y = Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;

            x = Math.cos(rot) * innerRadius;
            y = Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
          }
          ctx.lineTo(0, -outerRadius);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      }

      // 3. Update & Draw Floating Lily Petals (Realistic petal wind physics)
      const currentPetals = petalsRef.current;
      for (let i = currentPetals.length - 1; i >= 0; i--) {
        const p = currentPetals[i];

        // Advanced curling / waving wind equations
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.y / 30 + p.id.charCodeAt(0)) * 0.8;
        p.rotation += p.rotationSpeed;
        p.scaleX = Math.sin(p.rotation);

        // Gradually fade out as it reaches the bottom or ages
        if (p.y > canvas.height - 40) {
          p.opacity -= 0.015;
        }

        if (p.y > canvas.height || p.opacity <= 0) {
          currentPetals.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(p.scaleX, 1);
        ctx.globalAlpha = p.opacity;

        // Custom draw lily petal shape: an organic elongated leaf/petal structure
        if (p.type === 'lily_petal') {
          ctx.fillStyle = p.color;
          ctx.strokeStyle = '#fbcfe8';
          ctx.lineWidth = 0.5;

          ctx.beginPath();
          // Lily petal representation via curves
          ctx.moveTo(0, -p.size * 1.6);
          // Left side curve
          ctx.bezierCurveTo(-p.size * 0.9, -p.size * 0.8, -p.size * 0.9, p.size * 0.6, 0, p.size * 1.4);
          // Right side curve
          ctx.bezierCurveTo(p.size * 0.9, p.size * 0.6, p.size * 0.9, -p.size * 0.8, 0, -p.size * 1.6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Subtle center petal lines
          ctx.beginPath();
          ctx.strokeStyle = '#f472b6';
          ctx.lineWidth = 0.35;
          ctx.moveTo(0, -p.size * 1.3);
          ctx.lineTo(0, p.size * 0.9);
          ctx.stroke();
        } else if (p.type === 'heart') {
          // Little supplementary pink hearts
          ctx.fillStyle = p.color || '#ff85a1';
          ctx.beginPath();
          const hs = p.size * 0.85;
          ctx.moveTo(0, hs / 4);
          ctx.bezierCurveTo(-hs / 2, -hs / 2, -hs, -hs / 4, -hs, hs / 4);
          ctx.bezierCurveTo(-hs, hs * 0.7, -hs / 4, hs * 0.9, 0, hs * 1.3);
          ctx.bezierCurveTo(hs / 4, hs * 0.9, hs, hs * 0.7, hs, hs * 0.4);
          ctx.bezierCurveTo(hs, -hs / 4, hs / 2, -hs / 2, 0, hs / 4);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      }

      // Continuously top-off petals with wind if the mouse is hovered
      if (isHovered && Math.random() < 0.28) {
        spawnRandomPetal(
          lastMousePos.current.x + (Math.random() - 0.5) * 80,
          lastMousePos.current.y + (Math.random() - 0.5) * 40
        );
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isHovered]);

  // Method to spawn an elite fluttering flower petal
  const spawnRandomPetal = (x: number, y: number) => {
    petalsRef.current.push({
      id: Math.random().toString(),
      x: x,
      y: y,
      size: Math.random() * 8 + 7,
      speedY: Math.random() * 1.5 + 1.2,
      speedX: (Math.random() - 0.5) * 1.6,
      rotation: Math.random() * Math.PI,
      rotationSpeed: (Math.random() - 0.5) * 0.04,
      opacity: Math.random() * 0.35 + 0.65,
      scaleX: 1,
      color: Math.random() > 0.35 ? '#ffffff' : '#fff1f2', // Soft white & blushing lily tones
      type: Math.random() > 0.15 ? 'lily_petal' : 'heart'
    });
  };

  // Capture Mouse Movment & Spawn elements
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    lastMousePos.current = { x, y };

    // Calculate drag velocity to make movement look extremely fluid
    const dx = x - lastMousePos.current.x;
    const dy = y - lastMousePos.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // If active movement over the interactive space, release trailing stars and petals or hearts
    if (dist > 2) {
      if (Math.random() < 0.45) {
        spawnRandomPetal(x, y);
      }

      // Magical gold trail sparkles
      if (Math.random() < 0.2) {
        sparklesRef.current.push({
          id: Math.random().toString(),
          x,
          y,
          size: Math.random() * 3 + 1,
          speedX: (Math.random() - 0.5) * 2,
          speedY: (Math.random() - 0.5) * 2 - 1,
          color: '#fef08a',
          opacity: 0.8,
          scale: 1
        });
      }
    }
  };

  // Watering action creates cool glowing falling water lines
  const waterTheBouquet = () => {
    if (!canvasRef.current) return;
    const w = canvasRef.current.width;
    setWaterCount(prev => prev + 1);
    setBloomMeter(prev => Math.min(100, prev + 8));
    setBloomScale(1.15);
    setTimeout(() => setBloomScale(1.0), 400);

    // Play high water chime synthesis tone
    onFlowerChime(880);

    // Spawn 25 falling water drop particles from top of canvas
    for (let i = 0; i < 28; i++) {
      waterDropsRef.current.push({
        id: Math.random().toString(),
        x: (w * 0.25) + Math.random() * (w * 0.5),
        y: Math.random() * 50 - 60,
        speedY: Math.random() * 3 + 4,
        speedX: (Math.random() - 0.5) * 0.8,
        size: Math.random() * 2 + 1.5,
        opacity: Math.random() * 0.4 + 0.6
      });
    }

    // Spawn a shiny plant hydration sparkle array
    for (let i = 0; i < 15; i++) {
      sparklesRef.current.push({
        id: Math.random().toString(),
        x: (w * 0.3) + Math.random() * (w * 0.4),
        y: 180 + Math.random() * 120,
        size: Math.random() * 4 + 2,
        speedX: (Math.random() - 0.5) * 3,
        speedY: -Math.random() * 4 - 1,
        color: '#60a5fa',
        opacity: 0.9,
        scale: 1,
        emoji: '💧'
      });
    }
  };

  // Sprinkles romantic hearts everywhere
  const sendHugShower = () => {
    if (!canvasRef.current) return;
    const cv = canvasRef.current;
    setHugCount(prev => prev + 1);
    setBloomMeter(prev => Math.min(100, prev + 5));
    onFlowerChime(523.25); // Warm C5 sound

    const heartEmojis = ['💖', '❤️', '🥰', '🌸', '💐', '👩‍❤️‍👨'];

    // Spawn lovely hearts rising from bouquet ribbon center
    for (let k = 0; k < 20; k++) {
      sparklesRef.current.push({
        id: Math.random().toString(),
        x: cv.width / 2 + (Math.random() - 0.5) * 60,
        y: 280 + (Math.random() - 0.5) * 30,
        size: Math.random() * 8 + 8,
        speedX: (Math.random() - 0.5) * 5,
        speedY: -Math.random() * 5 - 2,
        color: '#f43f5e',
        opacity: 0.95,
        scale: 1.2,
        emoji: heartEmojis[k % heartEmojis.length]
      });
    }
  };

  // Tap action on a flower plays audio chime and triggers explosive particles
  const handleFlowerTap = (flowerIndex: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveFlower(flowerIndex);
    setTimeout(() => setActiveFlower(null), 350);

    const freqs = [523.25, 659.25, 783.99, 1046.50]; // Sweet chord tones (C5, E5, G5, C6)
    const activeFreq = freqs[flowerIndex % freqs.length];

    // Play chime sound
    onFlowerChime(activeFreq);

    // Explosion of customized colorful star shapes at target location
    const rect = e.currentTarget.getBoundingClientRect();
    const canvas = canvasRef.current;
    if (canvas) {
      const cRect = canvas.getBoundingClientRect();
      const clickX = e.clientX - cRect.left;
      const clickY = e.clientY - cRect.top;

      // release petal gusts
      for (let i = 0; i < 8; i++) {
        spawnRandomPetal(clickX, clickY);
      }

      // release magical star bursts
      for (let i = 0; i < 12; i++) {
        sparklesRef.current.push({
          id: Math.random().toString(),
          x: clickX,
          y: clickY,
          size: Math.random() * 3 + 2,
          speedX: (Math.random() - 0.5) * 6,
          speedY: (Math.random() - 0.5) * 6 - 2,
          color: flowerIndex === 0 ? '#fef08a' : flowerIndex === 1 ? '#fda4af' : '#c084fc',
          opacity: 0.9,
          scale: 1
        });
      }
    }
  };

  // Reset bloom meter
  const resetBloom = () => {
    setBloomMeter(30);
    setWaterCount(0);
    setHugCount(0);
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Dynamic Instruction Title */}
      <div className="text-center mb-3">
        <p className="text-xs bg-pink-100 hover:bg-pink-200 text-pink-700 px-3 py-1 rounded-full font-cute inline-block mb-1.5 border border-pink-200 shadow-sm transition-all duration-300">
          ✨ Arahkan mouse-mu / gosok buketnya agar kelopaknya jatuh berguguran! ✨
        </p>
        <p className="text-[11px] text-pink-500 font-medium">Tips: Coba klik guncangkan bunga lily untuk mendengar bunyinya!</p>
      </div>

      {/* Main interactive visual card */}
      <div 
        ref={containerRef}
        className="w-full max-w-md aspect-[4/5] bg-gradient-to-b from-rose-50/70 to-pink-50/70 rounded-[40px] border-4 border-white/85 shadow-lg relative overflow-hidden transition-all select-none"
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* HTML Canvas Background Layer for moving particles (petals, rain, hearts) */}
        <canvas 
          ref={canvasRef} 
          className="absolute inset-0 pointer-events-none z-20"
        />

        {/* Ambient sparkling star background grids */}
        <div className="absolute inset-0 z-0 opacity-40 pointer-events-none text-rose-300">
          <Sparkles className="w-5 h-5 absolute top-12 left-[15%] animate-pulse" />
          <Sparkles className="w-4 h-4 absolute top-24 right-[20%] animate-ping [animation-duration:3s]" />
          <Heart className="w-5 h-5 absolute bottom-40 left-[18%] text-pink-300 fill-pink-100 animate-bounce [animation-duration:4s]" />
          <Sparkles className="w-6 h-6 absolute bottom-24 right-[15%] animate-pulse" />
        </div>

        {/* Vector SVG Bouquet Illustration Area with smooth dynamic scaling */}
        <div 
          className="absolute inset-0 flex items-center justify-center z-10 p-4"
          style={{ 
            transform: `scale(${bloomScale})`,
            transition: 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
          }}
        >
          <svg 
            width="100%" 
            height="100%" 
            viewBox="0 0 360 440" 
            fill="none" 
            xmlns="https://www.w3.org/2000/svg"
            className="drop-shadow-[0_15px_30px_rgba(244,63,94,0.12)]"
          >
            {/* 1. Behind Paper Back layer wrap */}
            <path 
              d="M120 400 L50 220 L180 150 L310 220 L240 400 Z" 
              fill={selectedWrap.secondary} 
              opacity="0.85" 
            />

            {/* 2. Green Bouquet Stems coming down */}
            <g stroke="#4d7c0f" strokeWidth="8" strokeLinecap="round" opacity="0.8">
              {/* stem 1-left */}
              <path d="M120 220 Q160 300 175 350" />
              {/* stem 2-mid */}
              <path d="M180 180 Q180 290 180 350" />
              {/* stem 3-right */}
              <path d="M240 220 Q200 300 185 350" />
            </g>

            {/* Leaves and ferns embellishing the bouquet */}
            <g fill="#65a30d" opacity="0.9">
              {/* leaf 1 */}
              <path d="M110 240 Q70 200 100 180 Q120 210 110 240" />
              {/* leaf 2 */}
              <path d="M250 240 Q290 200 260 180 Q240 210 250 240" />
              {/* leaf 3 */}
              <path d="M180 190 Q210 150 200 130 Q170 150 180 190" />
            </g>

            {/* 3. FRONT Wrapping Paper Folds (Gives premium layered cardboard ribbon looks) */}
            {/* Wrapping flap left side */}
            <path 
              d="M180 370 L50 215 L120 180 L180 370 Z" 
              fill={selectedWrap.primary} 
              stroke={selectedWrap.secondary}
              strokeWidth="2"
            />
            {/* Wrapping flap right side */}
            <path 
              d="M180 370 L310 215 L240 180 L180 370 Z" 
              fill={selectedWrap.primary} 
              stroke={selectedWrap.secondary}
              strokeWidth="2"
            />
            
            {/* Wrapping Inner center seal */}
            <path 
              d="M115 280 L180 370 L245 280 L180 240 Z" 
              fill={selectedWrap.secondary} 
              opacity="0.7" 
            />

            {/* Bouquet Base wrapping fold */}
            <path 
              d="M140 330 L180 410 L220 330 Q180 355 140 330Z" 
              fill={selectedWrap.primary} 
              stroke={selectedWrap.secondary}
              strokeWidth="1.5"
            />

            {/* 4. THE INTERACTIVE lily flowers (SVG heads with custom click bubbles) */}
            
            {/* LILY 1: LEFT SIDE FLOWER */}
            <g 
              onClick={(e) => handleFlowerTap(1, e)}
              className="cursor-pointer group select-none"
              style={{
                transform: activeFlower === 1 ? 'scale(1.22) translate(-10px, -15px)' : 'scale(1)',
                transformOrigin: '120px 220px',
                transition: 'transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.2)'
              }}
            >
              {/* flower backing aura */}
              <circle cx="120" cy="220" r="35" fill="#ffffff" opacity="0.45" className="group-hover:opacity-75 transition-opacity" />
              
              {/* 6 Elegant Petals (White lilies with soft yellow center accents) */}
              <g fill="#ffffff" stroke="#fecdd3" strokeWidth="1.5">
                {/* Petal T */}
                <path d="M120 220 Q120 170 120 160 Q130 185 120 220" />
                {/* Petal TR */}
                <path d="M120 220 Q160 190 170 190 Q145 210 120 220" />
                {/* Petal BR */}
                <path d="M120 220 Q160 250 165 260 Q135 240 120 220" />
                {/* Petal B */}
                <path d="M120 220 Q120 270 120 280 Q110 245 120 220" />
                {/* Petal BL */}
                <path d="M120 220 Q80 250 75 260 Q105 240 120 220" />
                {/* Petal TL */}
                <path d="M120 220 Q80 190 70 190 Q95 210 120 220" />
              </g>

              {/* Yellow Flower Bud / Center Core */}
              <circle cx="120" cy="220" r="10" fill="#fef08a" />
              <g stroke="#facc15" strokeWidth="2">
                {/* pistils */}
                <line x1="120" y1="220" x2="114" y2="204" />
                <line x1="120" y1="220" x2="126" y2="204" />
                <line x1="120" y1="220" x2="120" y2="200" />
              </g>
              {/* Red-orange stamens tip */}
              <circle cx="114" cy="204" r="2.5" fill="#f97316" />
              <circle cx="126" cy="204" r="2.5" fill="#f97316" />
              <circle cx="120" cy="200" r="2.5" fill="#f97316" />
            </g>


            {/* LILY 2: CENTER-TOP FLOWER (Slightly larger master flower) */}
            <g 
              onClick={(e) => handleFlowerTap(0, e)}
              className="cursor-pointer group select-none"
              style={{
                transform: activeFlower === 0 ? 'scale(1.25) translate(0px, -20px)' : 'scale(1)',
                transformOrigin: '180px 165px',
                transition: 'transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.2)'
              }}
            >
              <circle cx="180" cy="165" r="42" fill="#ffffff" opacity="0.45" className="group-hover:opacity-75 transition-opacity" />
              
              <g fill="#ffffff" stroke="#fbcfe8" strokeWidth="1.8">
                {/* Beautiful pointy Lily Petals */}
                {/* Petal 1 - vertical up */}
                <path d="M180 165 Q180 100 180 95 Q192 125 180 165" />
                {/* Petal 2 - TR */}
                <path d="M180 165 Q230 125 240 125 Q212 150 180 165" />
                {/* Petal 3 - BR */}
                <path d="M180 165 Q230 205 235 215 Q202 190 180 165" />
                {/* Petal 4 - vertical down */}
                <path d="M180 165 Q180 230 180 235 Q168 195 180 165" />
                {/* Petal 5 - BL */}
                <path d="M180 165 Q130 205 125 215 Q158 190 180 165" />
                {/* Petal 6 - TL */}
                <path d="M180 165 Q130 125 120 125 Q148 150 180 165" />
              </g>

              {/* Blushing warm yellow center radial glow */}
              <circle cx="180" cy="165" r="13" fill="#fef08a" opacity="0.9" />
              <circle cx="180" cy="165" r="7" fill="#fde047" />

              {/* Stamens */}
              <g stroke="#eab308" strokeWidth="2.5">
                <line x1="180" y1="165" x2="172" y2="145" />
                <line x1="180" y1="165" x2="188" y2="145" />
                <line x1="180" y1="165" x2="180" y2="140" />
              </g>
              <circle cx="172" cy="145" r="3" fill="#ea580c" />
              <circle cx="188" cy="145" r="3" fill="#ea580c" />
              <circle cx="180" cy="140" r="3" fill="#ea580c" />
            </g>


            {/* LILY 3: RIGHT SIDE FLOWER */}
            <g 
              onClick={(e) => handleFlowerTap(2, e)}
              className="cursor-pointer group select-none"
              style={{
                transform: activeFlower === 2 ? 'scale(1.22) translate(10px, -15px)' : 'scale(1)',
                transformOrigin: '240px 220px',
                transition: 'transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.2)'
              }}
            >
              <circle cx="240" cy="220" r="35" fill="#ffffff" opacity="0.45" className="group-hover:opacity-75 transition-opacity" />
              
              <g fill="#ffffff" stroke="#fecdd3" strokeWidth="1.5">
                <path d="M240 220 Q240 170 240 160 Q250 185 240 220" />
                <path d="M240 220 Q280 190 290 190 Q265 210 240 220" />
                <path d="M240 220 Q280 250 285 260 Q255 240 240 220" />
                <path d="M240 220 Q240 270 240 280 Q230 245 240 220" />
                <path d="M240 220 Q200 250 195 260 Q225 240 240 220" />
                <path d="M240 220 Q200 190 190 190 Q215 210 240 220" />
              </g>

              <circle cx="240" cy="220" r="10" fill="#fef08a" />
              <g stroke="#facc15" strokeWidth="2">
                <line x1="240" y1="220" x2="234" y2="204" />
                <line x1="240" y1="220" x2="246" y2="204" />
                <line x1="240" y1="220" x2="240" y2="200" />
              </g>
              <circle cx="234" cy="204" r="2.5" fill="#f97316" />
              <circle cx="246" cy="204" r="2.5" fill="#f97316" />
              <circle cx="240" cy="200" r="2.5" fill="#f97316" />
            </g>

            {/* Glowing fairy dust stars floating within the lilies */}
            <circle cx="150" cy="180" r="3" fill="#fef08a" className="animate-ping" />
            <circle cx="210" cy="180" r="2.5" fill="#fef08a" className="animate-ping" />

            {/* 5. GORGEOUS BIG FRONT SATIN RIBBON TIE */}
            {/* The satin knot */}
            <rect x="165" y="342" width="30" height="15" rx="6" fill={selectedWrap.ribbon} />
            {/* Left Bow Loop */}
            <path 
              d="M170 350 C140 330 135 375 165 352" 
              fill={selectedWrap.ribbon} 
              stroke={selectedWrap.primary}
              strokeWidth="2.5"
            />
            {/* Right Bow Loop */}
            <path 
              d="M190 350 C220 330 225 375 195 352" 
              fill={selectedWrap.ribbon} 
              stroke={selectedWrap.primary}
              strokeWidth="2.5"
            />
            {/* Hanging ribbon tail 1 */}
            <path d="M172 355 Q150 390 160 410" stroke={selectedWrap.ribbon} strokeWidth="5" strokeLinecap="round" />
            {/* Hanging ribbon tail 2 */}
            <path d="M188 355 Q210 390 200 410" stroke={selectedWrap.ribbon} strokeWidth="5" strokeLinecap="round" />

            {/* Tiny gold heart icon representing love directly printed on the wrapper */}
            <path 
              d="M180 295 C178 290 170 290 170 297 C170 302 180 306 180 309 C180 306 190 302 190 297 C190 290 182 290 180 295Z" 
              fill="#f43f5e" 
            />
          </svg>
        </div>

        {/* Dynamic Water & Hug feedback floaters */}
        <div className="absolute top-4 left-4 z-30 font-cute text-pink-700 font-semibold bg-white/80 backdrop-blur-sm shadow-sm py-1.5 px-3 rounded-full text-xs flex items-center gap-1">
          🌸 Tingkat Mekar Lily: {bloomMeter}%
        </div>

        {/* Interactive floating water can status */}
        {(waterCount > 0 || hugCount > 0) && (
          <div className="absolute bottom-4 right-4 z-30 flex flex-col gap-1 items-end pointer-events-none">
            {waterCount > 0 && (
              <span className="text-[10px] bg-sky-100 text-sky-700 font-semibold px-2 py-0.5 rounded-full shadow-sm animate-bounce">
                💧 Disiram x{waterCount}
              </span>
            )}
            {hugCount > 0 && (
              <span className="text-[10px] bg-rose-100 text-rose-700 font-semibold px-2 py-0.5 rounded-full shadow-sm animate-bounce">
                🤗 Pelukan x{hugCount}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Interactive Controls Panel underneath */}
      <div className="w-full max-w-sm bg-white p-4.5 rounded-3xl mt-4 border-2 border-pink-100 shadow-sm flex flex-col gap-4">
        {/* Buttons section: Spray Water or Give Hugs */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={waterTheBouquet}
            className="flex items-center justify-center gap-1.5 py-3 px-2 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-700 font-cute font-bold text-xs shadow-sm transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <span>💧</span>
            <span>Siram Air Kemilau</span>
          </button>
          
          <button
            onClick={sendHugShower}
            className="flex items-center justify-center gap-1.5 py-3 px-2 rounded-2xl bg-rose-100 hover:bg-rose-200 text-rose-700 font-cute font-bold text-xs shadow-sm transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <span>🤗</span>
            <span>Kirim Pelukan Kasih</span>
          </button>
        </div>

        {/* Change wrapping color picker custom option slider */}
        <div>
          <span className="text-[10px] text-pink-400 font-bold uppercase tracking-wider block mb-2 text-center flex items-center justify-center gap-1">
            <Layers className="w-3 h-3" /> Ganti Kertas Kado Buket Lily:
          </span>
          <div className="flex justify-center gap-2 overflow-x-auto py-1">
            {WRAPPING_PAPERS.map((wrap) => (
              <button
                key={wrap.id}
                onClick={() => {
                  setSelectedWrap(wrap);
                  onFlowerChime(392); // soft low note
                }}
                className={`flex flex-col items-center gap-1 p-1.5 rounded-2xl border-2 transition-all ${
                  selectedWrap.id === wrap.id 
                    ? 'border-pink-500 bg-pink-50 scale-105 shadow-sm' 
                    : 'border-transparent bg-gray-50 hover:bg-pink-50/50'
                }`}
              >
                <div 
                  className="w-7 h-7 rounded-xl shadow-inner border border-stone-200/50" 
                  style={{ backgroundColor: wrap.primary }}
                />
                <span className="text-[9px] font-semibold text-gray-600 px-1">{wrap.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Simple Utility control triggers (such as clean petals falling) */}
        <div className="flex items-center justify-between pt-1 border-t border-dashed border-pink-100 text-[10px]">
          <span className="text-pink-400 font-medium">Buatan Tulus Spesial Buat Cia</span>
          <button
            onClick={resetBloom}
            className="text-pink-400 hover:text-pink-600 flex items-center gap-1 font-semibold"
            title="Reset interaksi kado"
          >
            <RefreshCw className="w-3 h-3" /> Ulangi Bunga
          </button>
        </div>
      </div>
    </div>
  );
}
