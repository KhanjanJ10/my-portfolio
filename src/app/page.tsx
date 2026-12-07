"use client";
import React, { useState, useEffect, useRef, ReactNode } from 'react';
import { 
  MonitorPlay, Layers, Crosshair, Sparkles, 
  Clock, CheckCircle2, ChevronRight, Maximize, 
  Move, GripHorizontal, FileVideo, Hexagon,
  Download, ArrowRightLeft, AlignLeft, ShieldCheck,
  Zap, FileCheck, SplitSquareHorizontal, Gauge
} from 'lucide-react';

// --- INTERFACES & TYPES ---

interface MousePosition {
  x: number;
  y: number;
  boundedX: number;
  boundedY: number;
}

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  primary?: boolean;
}

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  delay?: number | string;
}

interface StatCardProps {
  label: string;
  value: string;
  suffix: string;
  delay: number | string;
  highlight?: boolean;
}

interface ConfidenceCardProps {
  title: string;
  desc: string;
}

interface DemoCardProps {
  type: string;
  title: string;
  stats: string[];
  improvements: string;
  accent: 'red' | 'blue' | 'green';
  fileUrl: string;
}

interface WorkflowNodeProps {
  step: string;
  title: string;
  desc: string;
  side: 'left' | 'right';
  isLast?: boolean;
}

// --- CUSTOM HOOKS FOR CINEMATIC MOTION ---

const useMousePosition = (): MousePosition => {
  const [mousePosition, setMousePosition] = useState<MousePosition>({ x: 0, y: 0, boundedX: 0, boundedY: 0 });
  
  useEffect(() => {
    const updateMousePosition = (e: MouseEvent) => {
      setMousePosition({ 
        x: e.clientX, 
        y: e.clientY,
        boundedX: (e.clientX / window.innerWidth - 0.5) * 2,
        boundedY: (e.clientY / window.innerHeight - 0.5) * 2 
      });
    };
    window.addEventListener('mousemove', updateMousePosition);
    return () => window.removeEventListener('mousemove', updateMousePosition);
  }, []);
  
  return mousePosition;
};

const useScrollReveal = (options: IntersectionObserverInit = { threshold: 0.1 }, triggerOnce: boolean = true): [React.MutableRefObject<HTMLDivElement | null>, boolean] => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
      
      if (entry.isIntersecting && triggerOnce) {
        observer.unobserve(entry.target);
      }
    }, options);
    
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [options, triggerOnce]);
  
  return [ref, isVisible];
};

const useCounter = (end: number, duration: number = 2000, isVisible: boolean): number => {
  const [count, setCount] = useState<number>(0);

  useEffect(() => {
    if (!isVisible) {
      setCount(0);
      return;
    }

    let startTime: number | null = null;
    let animationFrameId: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.floor(easeProgress * end));
      
      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };
    
    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [end, duration, isVisible]);

  return count;
};

const useScrollProgress = (): [React.MutableRefObject<HTMLDivElement | null>, number] => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      
      const distanceScrolled = (windowHeight / 2) - rect.top;
      const percent = (distanceScrolled / rect.height) * 100;
      
      setProgress(Math.max(0, Math.min(percent, 100)));
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); 
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return [ref, progress];
};

// --- REUSABLE PREMIUM UI COMPONENTS ---

const MagneticButton: React.FC<MagneticButtonProps> = ({ children, className = '', primary = false }) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!ref.current) return;
    const { clientX, clientY } = e;
    const { width, height, left, top } = ref.current.getBoundingClientRect();
    const x = (clientX - (left + width / 2)) * 0.2;
    const y = (clientY - (top + height / 2)) * 0.2;
    setPosition({ x, y });
  };

  const handleMouseLeave = () => setPosition({ x: 0, y: 0 });

  return (
    <button
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
      className={`relative px-8 py-4 rounded-full font-medium transition-all duration-300 ease-out flex items-center gap-2 group
        ${primary 
          ? 'bg-white text-black hover:bg-zinc-200 hover:scale-105 hover:shadow-[0_0_30px_rgba(255,255,255,0.3)]' 
          : 'bg-white/5 text-white border border-white/10 backdrop-blur-md hover:bg-white/10 hover:border-white/20'
        } ${className}`}
    >
      {children}
    </button>
  );
};

const GlassCard: React.FC<GlassCardProps> = ({ children, className = "", delay = "0" }) => {
  const [ref, isVisible] = useScrollReveal();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [localMouse, setLocalMouse] = useState({ x: 50, y: 50 });
  
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setLocalMouse({ x, y });
  };

  const setRefs = (node: HTMLDivElement | null) => {
    ref.current = node;
    cardRef.current = node;
  };

  return (
    <div
      ref={setRefs}
      onMouseMove={handleMouseMove}
      style={{
        transitionDelay: `${delay}ms`,
        '--mouse-x': `${localMouse.x}%`,
        '--mouse-y': `${localMouse.y}%`,
      } as React.CSSProperties}
      className={`relative group rounded-3xl border border-white/5 bg-[#0a0a0a]/80 overflow-hidden backdrop-blur-xl transition-all duration-1000
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}
        ${className}`}
    >
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-10"
        style={{ background: 'radial-gradient(circle at var(--mouse-x) var(--mouse-y), rgba(229,9,20,0.08) 0%, transparent 50%)' }}
      />
      <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none z-10"
           style={{ background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.3) 25%, transparent 30%)' }} />
      <div className="relative z-20 h-full">
        {children}
      </div>
    </div>
  );
};

// --- TECHNICAL INTERACTIVE COMPONENTS ---

const InteractiveComparison: React.FC = () => {
  const [sliderPos, setSliderPos] = useState<number>(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percentage = (x / rect.width) * 100;
    setSliderPos(percentage);
  };

  return (
    <div className="max-w-5xl mx-auto my-32 px-6">
      <div className="text-center mb-12">
        <h2 className="text-sm font-mono text-zinc-500 tracking-widest mb-4 uppercase flex items-center justify-center gap-2">
          <ArrowRightLeft size={16} /> Interactive Demonstration
        </h2>
        <h3 className="text-4xl md:text-5xl font-bold tracking-tight text-white">The Difference is in the Details.</h3>
        <p className="text-zinc-400 mt-4 max-w-2xl mx-auto">Drag the slider to compare raw, unedited subtitles against frame-accurate, professional synchronization optimized for reading speed.</p>
      </div>

      <div 
        ref={containerRef}
        className="relative h-[400px] w-full rounded-3xl border border-white/10 overflow-hidden cursor-ew-resize bg-[#050505] touch-none"
        onMouseMove={(e) => handleMove(e.clientX)}
        onTouchMove={(e) => handleMove(e.touches[0].clientX)}
      >
        {/* RIGHT SIDE (PRO - BOTTOM LAYER) */}
        <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 to-black p-8 md:p-12 flex flex-col justify-end">
          <div className="w-full h-12 relative flex items-end opacity-50">
            <div className="w-full h-[1px] bg-white/20 mb-2 absolute bottom-0"></div>
            <div className="absolute left-[10%] bottom-0 w-[40%] h-4 bg-green-500/20 border-l border-r border-green-500/50"></div>
          </div>
        </div>

        {/* LEFT SIDE (RAW - TOP LAYER) */}
        <div 
          className="absolute inset-0 bg-gradient-to-br from-zinc-800 to-zinc-950 p-8 md:p-12 flex flex-col justify-end border-r border-red-500/50 shadow-[5px_0_30px_rgba(229,9,20,0.2)] z-10"
          style={{ clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)` }}
        >
          <div className="w-full h-12 relative flex items-end opacity-50">
            <div className="w-full h-[1px] bg-white/20 mb-2 absolute bottom-0"></div>
            <div className="absolute left-[15%] bottom-0 w-[20%] h-4 bg-red-500/20 border-l border-r border-red-500/50"></div>
          </div>
        </div>

        {/* --- DATA LAYER (STATS + TEXT OVERLAY) --- */}
        <div className="absolute inset-0 pointer-events-none z-20">
          
          {/* PRO UI BUNDLE */}
          <div className={`absolute inset-0 p-8 md:p-12 flex flex-col transition-opacity duration-200 ${sliderPos <= 50 ? 'opacity-100' : 'opacity-0'}`}>
            <div className="flex justify-end items-start w-full">
              <div className="text-right flex items-center gap-4">
                <div>
                  <div className="text-sm text-zinc-500 font-mono">CPS: <span className="text-green-400">14.2 (Optimal)</span></div>
                  <div className="text-sm text-zinc-500 font-mono">Duration: <span className="text-zinc-300">4.5s</span></div>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-green-900/20 text-green-400 text-xs font-mono border border-green-500/20">
                  <CheckCircle2 size={12} /> PRO SUBTITLES
                </div>
              </div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-[85%] md:w-[70%] p-6 bg-black rounded-xl border border-white/10 shadow-2xl flex flex-col items-center justify-center text-center">
                <p className="text-white text-xl md:text-2xl font-medium tracking-wide">
                  I think we should go to the store,
                </p>
                <p className="text-white text-xl md:text-2xl font-medium tracking-wide">
                  because we need milk and bread.
                </p>
              </div>
            </div>
          </div>

          {/* RAW UI BUNDLE */}
          <div className={`absolute inset-0 p-8 md:p-12 flex flex-col transition-opacity duration-200 ${sliderPos > 50 ? 'opacity-100' : 'opacity-0'}`}>
            <div className="flex justify-start items-start w-full">
              <div className="text-left flex items-center gap-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-red-900/20 text-red-400 text-xs font-mono border border-red-500/20">
                  <Zap size={12} /> RAW EXPORT
                </div>
                <div>
                  <div className="text-sm text-zinc-500 font-mono">CPS: <span className="text-red-400">28.5 (Too Fast)</span></div>
                  <div className="text-sm text-zinc-500 font-mono">Duration: <span className="text-zinc-300">2.0s</span></div>
                </div>
              </div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-[85%] md:w-[70%] p-6 bg-zinc-900 rounded-xl border border-zinc-700 shadow-2xl flex flex-col items-center justify-center text-center">
                <p className="text-white text-xl md:text-2xl font-medium tracking-wide" style={{textShadow: '1px 1px 0 #000'}}>
                  I think we should go to the store because we need milk and bread
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* SLIDER HANDLE */}
        <div 
          className="absolute top-0 bottom-0 w-px bg-white z-30 pointer-events-none"
          style={{ left: `${sliderPos}%` }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-zinc-900 border-2 border-white rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.3)]">
            <ArrowRightLeft size={14} className="text-white" />
          </div>
        </div>
      </div>
    </div>
  );
};

// --- BACKGROUND ANIMATIONS ---

const TechnicalBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20 z-0 mix-blend-screen">
      <div className="absolute top-[20%] left-[5%] animate-[float_15s_ease-in-out_infinite]">
        <div className="bg-black border border-zinc-800 p-3 rounded-lg shadow-2xl flex flex-col gap-2 w-64">
           <div className="flex justify-between text-[9px] font-mono text-zinc-500">
             <span>TC IN: 01:04:12:08</span>
             <span>TC OUT: 01:04:14:15</span>
           </div>
           <div className="h-6 flex items-end gap-1 opacity-50">
             {[...Array(20)].map((_, i) => (
               <div key={i} className="flex-1 bg-red-600/40 rounded-t-sm" style={{ height: `${25 + ((i * 37) % 75)}%` }}></div>
             ))}
           </div>
        </div>
      </div>
      <div className="absolute bottom-[20%] right-[5%] animate-[float_20s_ease-in-out_infinite_reverse]">
        <div className="bg-black border border-zinc-800 p-3 rounded-lg shadow-2xl flex flex-col gap-2">
           <div className="text-[10px] font-mono text-green-500 mb-1">✓ Alignment Verified</div>
           <div className="text-[10px] font-mono text-zinc-500">Gap: 2 frames (Optimal)</div>
           <div className="text-[10px] font-mono text-zinc-500">Reading: 12 CPS</div>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---

export default function App() {
  const mousePos = useMousePosition();
  const [workflowRef, workflowProgress] = useScrollProgress();
  
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      @keyframes float { 0% { transform: translateY(0px); } 50% { transform: translateY(-15px); } 100% { transform: translateY(0px); } }
      html { scroll-behavior: smooth; }
      ::-webkit-scrollbar { width: 8px; }
      ::-webkit-scrollbar-track { background: #050505; }
      ::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }
      ::-webkit-scrollbar-thumb:hover { background: #555; }
      .text-glow { text-shadow: 0 0 40px rgba(255,255,255,0.4); }
      .red-glow { box-shadow: 0 0 60px rgba(229,9,20,0.15); }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-300 font-sans selection:bg-red-900/50 selection:text-white overflow-hidden relative">
      
      {/* GLOBAL EFFECTS */}
      <div 
        className="fixed w-[800px] h-[800px] rounded-full pointer-events-none z-0 transition-transform duration-700 ease-out mix-blend-screen"
        style={{
          background: 'radial-gradient(circle, rgba(229,9,20,0.03) 0%, rgba(255,255,255,0.01) 30%, transparent 60%)',
          transform: `translate(${mousePos.x - 400}px, ${mousePos.y - 400}px)`
        }}
      />
      <div className="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wMykiLz48L3N2Zz4=')] pointer-events-none z-0" />

      {/* NAVIGATION */}
      <nav className="fixed top-0 w-full z-50 p-6 flex justify-between items-center bg-black/30 backdrop-blur-sm border-b border-white/10 transition-all shadow-sm">
        <div className="font-bold text-white tracking-tighter text-xl flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
          SUBLIME<span className="text-zinc-500 font-light">.PRO</span>
        </div>
        <div className="hidden md:flex gap-8 text-sm font-medium text-zinc-400">
          <a href="#experience" className="hover:text-white transition-colors">Experience</a>
          <a href="#demos" className="hover:text-white transition-colors">Technical Demos</a>
          <a href="#workflow" className="hover:text-white transition-colors">Workflow</a>
          <a href="#uiux" className="hover:text-white transition-colors">UI/UX (Bonus)</a>
        </div>
        <MagneticButton className="!px-5 !py-2 text-sm !bg-transparent border-none">
          Contact
        </MagneticButton>
      </nav>

      <main className="relative z-10">
        
        {/* 1. HERO SECTION */}
        <section className="relative min-h-screen flex items-center justify-center pt-20 px-6">
          <TechnicalBackground />
          
          <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-8 relative z-20">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-white/10 text-zinc-300 text-xs font-mono mb-8 backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
                AVAILABLE FOR FREELANCE SUBTITLE PROJECTS
              </div>
              
              <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-bold tracking-tighter leading-[1.05] text-white mb-6 text-glow"
                  style={{ transform: `translate(${mousePos.boundedX * -5}px, ${mousePos.boundedY * -5}px)`, transition: 'transform 0.1s ease-out' }}>
                Subtitle Editor.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-400 to-zinc-600">Localization Specialist.</span>
              </h1>
              
              <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mb-12 font-light leading-relaxed">
                Frame-accurate synchronization and premium localization. Crafting <span className="text-zinc-200">Netflix-standard workflows</span> with an underlying expertise in UI/UX design.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <MagneticButton primary>
                  Let's Discuss Your Next Production
                </MagneticButton>
                <MagneticButton>
                  View Technical Demos
                </MagneticButton>
              </div>
            </div>
            
            <div className="lg:col-span-4 relative hidden lg:block">
              <div className="relative w-full aspect-[4/5] rounded-3xl border border-white/5 bg-gradient-to-b from-zinc-900/50 to-black overflow-hidden backdrop-blur-2xl red-glow flex flex-col justify-center p-8">
                {/* Abstract Sync UI */}
                <div style={{ transform: `translate(${mousePos.boundedX * 10}px, ${mousePos.boundedY * 10}px)`, transition: 'transform 0.1s ease-out' }}>
                  <div className="text-xs font-mono text-zinc-500 mb-4 border-b border-white/10 pb-2">Master_Sequence_V4.srt</div>
                  <div className="space-y-4">
                    <div className="bg-white/5 border border-white/10 p-4 rounded-lg relative overflow-hidden">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-zinc-600"></div>
                      <div className="flex justify-between text-[10px] font-mono text-zinc-500 mb-2">
                        <span>01:00:24:12</span><span>01:00:26:05</span>
                      </div>
                      <div className="text-sm text-zinc-300 line-clamp-2">The timing on this block is perfect.</div>
                    </div>
                    <div className="bg-red-900/10 border border-red-500/30 p-4 rounded-lg relative overflow-hidden transform translate-x-4">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div>
                      <div className="flex justify-between text-[10px] font-mono text-red-400/50 mb-2">
                        <span>01:00:26:10</span><span>01:00:28:15</span>
                      </div>
                      <div className="text-sm text-white font-medium shadow-sm">Syncing exact frame cuts.</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. PROFESSIONAL EXPERIENCE */}
        <section id="experience" className="py-32 px-6 border-t border-white/5 bg-gradient-to-b from-transparent to-zinc-950">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <h2 className="text-sm font-mono text-zinc-500 tracking-widest mb-6 uppercase">Professional Experience</h2>
              <p className="text-3xl md:text-4xl font-medium text-white leading-tight tracking-tight mb-8">
                Media Associate specializing in <span className="text-zinc-500">technical quality control</span> and <span className="text-zinc-500">alignment</span>.
              </p>
              <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="flex items-center gap-3 text-sm text-zinc-400"><CheckCircle2 size={16} className="text-red-500"/> Subtitle QC</div>
                <div className="flex items-center gap-3 text-sm text-zinc-400"><CheckCircle2 size={16} className="text-red-500"/> Closed Captions</div>
                <div className="flex items-center gap-3 text-sm text-zinc-400"><CheckCircle2 size={16} className="text-red-500"/> Synchronization</div>
                <div className="flex items-center gap-3 text-sm text-zinc-400"><CheckCircle2 size={16} className="text-red-500"/> Netflix Workflows</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <StatCard label="Subtitle Files Processed" value="900" suffix="+" delay={0} />
              <StatCard label="Titles Worked On" value="75" suffix="+" delay={100} />
              <StatCard label="Months Production Exp" value="9" suffix="+" delay={200} />
              <StatCard label="Languages Worked On" value="35" suffix="+" delay={200} />
              <StatCard label="Deadline Success" value="100" suffix="%" delay={300} highlight />
            </div>
          </div>
        </section>

        {/* 3. INTERACTIVE SLIDER */}
        <InteractiveComparison />

        {/* 4. TECHNICAL PORTFOLIO DEMOS */}
        <section id="demos" className="py-32 px-6 relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[500px] bg-red-900/5 blur-[150px] rounded-full pointer-events-none" />
          
          <div className="max-w-7xl mx-auto">
            <div className="mb-16">
              <h2 className="text-sm font-mono text-zinc-500 tracking-widest mb-4 uppercase">Proof of Skill</h2>
              <h3 className="text-4xl md:text-5xl font-bold tracking-tight text-white">Technical Demonstrations.</h3>
              <p className="text-zinc-400 mt-4 max-w-xl">Real examples of timeline alignment, reading speed optimization, and rigorous quality control formatting.</p>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <DemoCard 
                type="Project 01" 
                title="Subtitle Synchronization" 
                stats={['Before/After Sync', 'Timeline Corrections', 'Shot-change alignment']}
                improvements="Corrected out-of-sync timestamps by anchoring to audio waveform transients and adhering to the 2-frame gap rule for shot changes."
                accent="red"
                fileUrl="/project-01-sync.srt"
              />
              <DemoCard 
                type="Project 02" 
                title="Closed Caption QC" 
                stats={['Reading Speed Opt.', 'Sound Effect Formatting', 'SDH Compliance']}
                improvements="Reduced CPS from 24 to 14 by restructuring line breaks and safely omitting non-essential dialogue to ensure comfortable reading."
                accent="blue"
                fileUrl="/project-02-qc.srt"
              />
              <DemoCard 
                type="Project 03" 
                title="Localization Formatting" 
                stats={['Line Break Fixes', 'Italics Formatting', 'Positioning']}
                improvements="Fixed automated translation breaks to follow natural linguistic phrasing and repositioned lower-thirds to avoid on-screen text collisions."
                accent="green"
                fileUrl="/project-03-localization.srt"
              />
            </div>
          </div>
        </section>

        {/* 5. SERVICES GRID */}
        <section className="py-32 px-6 border-t border-white/5 bg-zinc-950/30">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-20">
              <h2 className="text-4xl font-bold tracking-tight text-white mb-6">Professional Services</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { name: "Subtitle Synchronization", icon: <Clock /> },
                { name: "Subtitle Alignment", icon: <AlignLeft /> },
                { name: "Subtitle Timing", icon: <Gauge /> },
                { name: "Closed Captions", icon: <MonitorPlay /> },
                { name: "Localization Support", icon: <Layers /> },
                { name: "Quality Control (QC)", icon: <ShieldCheck /> },
                { name: "Subtitle Formatting", icon: <SplitSquareHorizontal /> },
                { name: "Format Conversion", icon: <FileCheck /> }
              ].map((skill, i) => (
                <GlassCard key={i} delay={i * 50} className="p-6 flex flex-col items-start justify-center gap-4 hover:border-zinc-500/50">
                  <div className="text-red-500/80 group-hover:text-red-400 transition-colors duration-300">
                    {React.cloneElement(skill.icon as any, { size: 28, strokeWidth: 1.5 })}
                  </div>
                  <span className="font-medium text-sm text-zinc-200">{skill.name}</span>
                </GlassCard>
              ))}
            </div>
          </div>
        </section>

        {/* 6. WHY WORK WITH ME */}
        <section className="py-32 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row gap-12 items-center">
              <div className="md:w-1/3">
                <h2 className="text-4xl font-bold tracking-tight text-white mb-6">Why Work<br/>With Me.</h2>
                <p className="text-zinc-400 font-light">I don't just generate text. I architect timelines that ensure your audience stays immersed in the story without noticing the interface.</p>
              </div>
              <div className="md:w-2/3 grid sm:grid-cols-2 gap-4">
                 <ConfidenceCard title="Frame-Accurate Synchronization" desc="Precision alignment to video cuts and audio transients." />
                 <ConfidenceCard title="Netflix Workflow Familiarity" desc="Adherence to strict global streaming delivery standards." />
                 <ConfidenceCard title="Fast Turnaround" desc="Reliable delivery without compromising quality control." />
                 <ConfidenceCard title="Professional Communication" desc="Clear, concise updates throughout the production pipeline." />
              </div>
            </div>
          </div>
        </section>

        {/* 7. HOW I WORK (Workflow) */}
        <section id="workflow" className="py-32 px-6 border-t border-white/5">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-4xl font-bold tracking-tight mb-20 text-center text-white">How I Work</h2>
            
            <div ref={workflowRef} className="relative border-l border-white/10 ml-6 md:ml-0 md:pl-0 md:border-none space-y-12 md:space-y-0 py-4">
              
              {/* STATIC BACKGROUND LINE */}
              <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-white/10 -translate-x-1/2 z-0"></div>
              
              {/* THE NEW GLOWING OVAL LASER */}
              <div 
                className="hidden md:block absolute left-1/2 top-0 w-1.5 rounded-full bg-gradient-to-b from-transparent via-red-600 to-red-400 -translate-x-1/2 z-0 transition-all duration-75 ease-out"
                style={{ 
                  height: `${workflowProgress}%`,
                  boxShadow: '0 0 15px 2px rgba(255,50,50,0.6), 0 0 30px 4px rgba(229,9,20,0.4)' 
                }}
              >
                {/* The Shiny / Glittery Oval Tip */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2.5 h-10 bg-white rounded-full blur-[1px] shadow-[0_0_30px_10px_rgba(255,0,0,0.9)] animate-pulse"></div>
                {/* Extra Ambient Glow */}
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-4 h-16 bg-red-400 rounded-full blur-[4px] shadow-[0_0_40px_20px_rgba(255,0,0,0.5)]"></div>
              </div>
              
              <WorkflowNode step="01" title="Receive & Analyze" desc="Ingest video, audio, and script assets. Assess technical requirements." side="left" />
              <WorkflowNode step="02" title="Subtitle Sync" desc="Drafting timestamps to dialogue." side="right" />
              <WorkflowNode step="03" title="Frame Alignment" desc="Adjusting blocks to shot changes and scene cuts." side="left" />
              <WorkflowNode step="04" title="Reading Speed (CPS)" desc="Optimizing line breaks for comfortable audience reading." side="right" />
              <WorkflowNode step="05" title="Quality Control (QC)" desc="Checking for overlaps, formatting errors, and compliance." side="left" />
              <WorkflowNode step="06" title="Localization Support" desc="Adapting idioms, formatting SDH for accessibility." side="right" />
              <WorkflowNode step="07" title="Final Export" desc="Converting to requested formats (SRT, VTT, SCC)." side="left" />
              <WorkflowNode step="08" title="Delivery" desc="Handing off production-ready assets." side="right" isLast />
            </div>
          </div>
        </section>

        {/* 8. UI/UX SHOWCASE */}
        <section id="uiux" className="py-32 px-6 border-t border-white/5 bg-zinc-950/80">
          <div className="max-w-7xl mx-auto">
             <div className="text-center mb-16">
                <h2 className="text-sm font-mono text-zinc-500 tracking-widest mb-4 uppercase">Secondary Advantage</h2>
                <h3 className="text-4xl font-bold tracking-tight text-white mb-6">Oh, and I design beautiful interfaces.</h3>
                <p className="text-zinc-400 max-w-2xl mx-auto">My experience in Subtitling is reinforced by a strong foundation in UI/UX design. I approach subtitle formatting with the same systemic, user-centric thinking I use to design Figma components and dashboards.</p>
             </div>

             <div className="grid lg:grid-cols-2 gap-8 opacity-80 hover:opacity-100 transition-opacity duration-500">
               <GlassCard className="p-8 h-[400px] flex flex-col relative overflow-hidden group">
                  <div className="flex justify-between items-center mb-8 relative z-10">
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                    </div>
                    <div className="text-xs font-mono text-zinc-500">SaaS_Dashboard.fig</div>
                  </div>
                  
                  <div className="flex-1 border border-white/10 rounded-xl bg-[#0a0a0a] p-6 relative z-10 flex flex-col gap-4 transform group-hover:scale-[1.02] transition-transform duration-700 ease-out">
                    <div className="flex gap-4">
                      <div className="w-1/3 h-20 bg-white/5 rounded-lg border border-white/5 p-4 flex flex-col justify-end"></div>
                      <div className="w-2/3 h-20 bg-white/5 rounded-lg border border-white/5 p-4 relative overflow-hidden">
                        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-blue-500/20 to-transparent"></div>
                      </div>
                    </div>
                    <div className="flex-1 bg-white/5 rounded-lg border border-white/5 p-4 flex flex-col gap-3">
                      {[1,2].map(i => (
                        <div key={i} className="w-full h-6 bg-white/5 rounded flex items-center px-4 gap-4">
                           <div className="w-2 h-2 rounded-full bg-zinc-500"></div>
                           <div className="h-1 w-full bg-white/10 rounded"></div>
                        </div>
                      ))}
                    </div>
                  </div>
               </GlassCard>

               <GlassCard className="p-8 h-[400px] flex flex-col relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                   <GripHorizontal size={120} className="text-zinc-100" />
                 </div>
                 <h4 className="text-xl font-medium text-white mb-2 relative z-10">Design Systems</h4>
                 <p className="text-sm text-zinc-500 mb-8 relative z-10">Tokens, components, and layout structures.</p>
                 
                 <div className="flex-1 grid grid-cols-2 gap-4 relative z-10">
                   <div className="flex flex-col gap-4">
                     <div className="p-4 border border-blue-500/30 bg-blue-500/5 rounded-lg border-dashed">
                       <div className="bg-white text-black px-4 py-2 rounded-md text-sm text-center font-medium mb-2">Primary CTA</div>
                     </div>
                     <div className="p-4 border border-purple-500/30 bg-purple-500/5 rounded-lg border-dashed">
                       <div className="text-xl font-bold text-white leading-none">Aa</div>
                     </div>
                   </div>
                   <div className="flex flex-col gap-4">
                     <div className="p-4 border border-green-500/30 bg-green-500/5 rounded-lg border-dashed flex flex-wrap gap-2">
                       <div className="w-6 h-6 rounded bg-zinc-800"></div>
                       <div className="w-6 h-6 rounded bg-zinc-400"></div>
                       <div className="w-6 h-6 rounded bg-white"></div>
                     </div>
                   </div>
                 </div>
               </GlassCard>
             </div>
          </div>
        </section>

        {/* 9. CONTACT CTA */}
        <section className="py-40 px-6 relative overflow-hidden border-t border-white/5">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-red-900/10 pointer-events-none"></div>
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <h2 className="text-5xl md:text-7xl font-bold tracking-tighter text-white mb-8">
              Need Professional <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-white">Subtitle Editing?</span>
            </h2>
            <p className="text-xl text-zinc-400 mb-12 font-light">Available for freelance synchronization, QC, and localization projects.</p>
            
            <form className="max-w-md mx-auto space-y-4 text-left mb-12" onSubmit={(e) => e.preventDefault()}>
              <div className="relative group">
                <input type="email" placeholder="Your Work Email" className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all" />
              </div>
              <div className="relative group">
                <textarea placeholder="Tell me about your production needs..." rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all resize-none"></textarea>
              </div>
              <MagneticButton primary className="w-full justify-center !py-5 text-lg">
                Let's Discuss Your Project
              </MagneticButton>
            </form>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="py-8 px-6 border-t border-white/5 text-center text-zinc-600 text-sm flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto">
          <div>© {new Date().getFullYear()} Professional Subtitling & Design.</div>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="https://linkedin.com/in/yourprofile" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">LinkedIn</a>
            <a href="mailto:khanjanjoshi91@gmail.com" className="hover:text-white transition-colors">Email</a>
          </div>
        </footer>

      </main>
    </div>
  );
}

// --- REFACTORED SUB-COMPONENTS ---

const StatCard: React.FC<StatCardProps> = ({ label, value, suffix, delay, highlight }) => {
  const [ref, isVisible] = useScrollReveal({ threshold: 0.1 }, false);
  const count = useCounter(parseInt(value), 2000, isVisible);

  return (
    <div ref={ref} className={`p-6 rounded-2xl border ${highlight ? 'bg-zinc-900/50 border-red-500/20' : 'bg-white/5 border-white/5'} backdrop-blur-sm transition-all duration-700
      ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className={`text-4xl md:text-5xl font-bold tracking-tighter mb-2 ${highlight ? 'text-white' : 'text-zinc-200'}`}>
        {count}{suffix}
      </div>
      <div className="text-sm text-zinc-500 uppercase tracking-wider font-mono">{label}</div>
    </div>
  );
};

const ConfidenceCard: React.FC<ConfidenceCardProps> = ({ title, desc }) => (
  <div className="p-6 border border-white/5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
    <CheckCircle2 size={24} className="text-zinc-400 mb-4" />
    <h4 className="text-lg font-medium text-white mb-2">{title}</h4>
    <p className="text-sm text-zinc-400 leading-relaxed">{desc}</p>
  </div>
);

const DemoCard: React.FC<DemoCardProps> = ({ type, title, stats, improvements, accent, fileUrl }) => {
  const accentColors = {
    red: 'border-red-500/30 text-red-400 bg-red-900/10',
    blue: 'border-blue-500/30 text-blue-400 bg-blue-900/10',
    green: 'border-green-500/30 text-green-400 bg-green-900/10'
  };

  return (
    <div className="group">
      <GlassCard className="h-full flex flex-col overflow-hidden">
        {/* Subtitle UI Header */}
        <div className="bg-black/50 border-b border-white/5 p-4 flex justify-between items-center">
          <div className="text-xs font-mono text-zinc-500">{type}</div>
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-zinc-700"></div>
            <div className="w-2 h-2 rounded-full bg-zinc-700"></div>
            <div className="w-2 h-2 rounded-full bg-zinc-700"></div>
          </div>
        </div>

        {/* Fake Subtitle Interface */}
        <div className="p-6 bg-[#0a0a0a] flex-1">
          <h4 className="text-xl font-bold text-white mb-4 group-hover:text-zinc-300 transition-colors">{title}</h4>
          
          {/* Waveform Mockup */}
          <div className="w-full h-12 bg-zinc-900/50 rounded border border-white/5 mb-4 relative overflow-hidden flex items-center px-2">
            <div className="absolute left-1/3 top-0 bottom-0 w-px bg-red-500/50 z-10"></div>
            <div className="flex-1 flex items-end gap-[2px] opacity-40">
              {[...Array(30)].map((_, i) => (
                <div key={i} className="w-full bg-zinc-500" style={{ height: `${Math.random() * 80 + 10}%` }}></div>
              ))}
            </div>
          </div>

          <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
            {improvements}
          </p>
          
          <div className="flex flex-col gap-2 mb-6">
            {stats.map((stat, i) => (
              <div key={i} className="flex items-center gap-2 text-xs font-mono text-zinc-500">
                <CheckCircle2 size={12} className={accentColors[accent].split(' ')[1]} /> {stat}
              </div>
            ))}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="p-4 border-t border-white/5 bg-zinc-900/50">
          <a href={fileUrl} download className="w-full py-3 flex justify-center items-center gap-2 text-xs font-mono font-medium text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded transition-colors">
            <Download size={14} /> DOWNLOAD SRT SAMPLE
          </a>
        </div>
      </GlassCard>
    </div>
  );
};

const WorkflowNode: React.FC<WorkflowNodeProps> = ({ step, title, desc, side, isLast = false }) => {
  const [ref, isVisible] = useScrollReveal({ threshold: 0.4 }, false);
  
  return (
    <div ref={ref} className={`relative flex items-center md:mb-12 ${side === 'left' ? 'md:flex-row' : 'md:flex-row-reverse'} group`}>
      
      {/* THE NEW IGNITING DOT */}
      <div className={`hidden md:flex absolute left-1/2 -translate-x-1/2 rounded-full border-2 z-20 items-center justify-center transition-all duration-700
        ${isVisible 
          ? 'w-5 h-5 bg-red-500 border-white/80 shadow-[0_0_30px_10px_rgba(255,50,50,0.8)] scale-110' 
          : 'w-4 h-4 bg-[#050505] border-zinc-800 shadow-none scale-50'}`}>
        {/* Inner white-hot core when hit by the laser */}
        <div className={`w-1.5 h-1.5 rounded-full bg-white transition-opacity duration-700 ${isVisible ? 'opacity-100 animate-pulse' : 'opacity-0'}`}></div>
      </div>

      {/* Content */}
      <div className={`md:w-1/2 flex ${side === 'left' ? 'md:justify-end md:pr-12' : 'md:justify-start md:pl-12'} w-full pl-8 md:pl-0`}>
        <div className={`max-w-sm w-full transition-all duration-[800ms] ease-out
          ${isVisible 
            ? 'opacity-100 translate-x-0' 
            : `opacity-0 ${side === 'left' ? 'md:-translate-x-20' : 'md:translate-x-20'} translate-y-4 md:translate-y-0`
          }`}
        >
          <div className="flex flex-col md:block">
            <span className="text-xs font-mono text-red-500 mb-1 block">Phase {step}</span>
            <h4 className="text-xl font-bold text-white mb-2">{title}</h4>
            <p className="text-sm text-zinc-500 leading-relaxed">{desc}</p>
          </div>
        </div>
      </div>
      
      {/* Mobile structural lines */}
      {!isLast && <div className="absolute left-0 top-8 bottom-[-2rem] w-px bg-white/10 md:hidden ml-[3px]" />}
      <div className={`absolute left-0 md:hidden w-2 h-2 rounded-full bg-[#0a0a0a] z-10 border transition-all duration-700
        ${isVisible ? 'border-red-500 bg-red-500' : 'border-zinc-600'}`}>
      </div>
    </div>
  );
};