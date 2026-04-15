'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import GlowButton from './ui/GlowButton';
import { useLanguage } from '@/lib/LanguageContext';

function useTypingAnimation(phrases: string[], speed = 60, pause = 2200) {
  const [displayText, setDisplayText] = useState('');
  const [phraseIdx,   setPhraseIdx]   = useState(0);
  const [isDeleting,  setIsDeleting]  = useState(false);

  useEffect(() => {
    const phrase = phrases[phraseIdx];
    const timer = setTimeout(() => {
      if (!isDeleting) {
        if (displayText.length < phrase.length) {
          setDisplayText(phrase.slice(0, displayText.length + 1));
        } else {
          setTimeout(() => setIsDeleting(true), pause);
        }
      } else {
        if (displayText.length > 0) {
          setDisplayText(displayText.slice(0, -1));
        } else {
          setIsDeleting(false);
          setPhraseIdx(i => (i + 1) % phrases.length);
        }
      }
    }, isDeleting ? speed / 2 : speed);
    return () => clearTimeout(timer);
  }, [displayText, phraseIdx, isDeleting, phrases, speed, pause]);

  return displayText;
}

function VideoMockup() {
  return (
    <motion.div
      className="relative w-full max-w-2xl mx-auto"
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-violet-200/50 to-purple-100/20 blur-2xl scale-105 pointer-events-none" />

      <div className="relative bg-white gradient-border rounded-2xl overflow-hidden shadow-[0_8px_60px_rgba(124,58,237,0.15),0_2px_8px_rgba(0,0,0,0.05)]">
        {/* Window bar */}
        <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-100">
          <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
          <div className="flex-1 mx-4 h-6 bg-gray-100 rounded-md flex items-center justify-center">
            <span className="text-[10px] text-gray-400 font-mono">veogen.app/editor</span>
          </div>
        </div>

        {/* Video area */}
        <div className="relative aspect-video bg-gradient-to-br from-[#1a0e35] to-[#0d0820] scanlines overflow-hidden">
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
            <motion.div
              className="text-center"
              animate={{ opacity: [0, 1, 1, 0], y: [10, 0, 0, -10] }}
              transition={{ duration: 5, times: [0, 0.1, 0.8, 1], repeat: Infinity, repeatDelay: 3 }}
            >
              <div className="w-32 h-1 bg-gradient-to-r from-violet-500 to-purple-400 rounded mx-auto mb-4" />
              <div className="text-2xl font-bold text-white mb-2">Resultados Q3</div>
              <div className="text-sm text-violet-300">Presentación con IA</div>
              <div className="flex gap-3 mt-6 justify-center">
                {['Ingresos', 'Crecimiento', 'Outlook'].map(label => (
                  <div key={label} className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 border border-white/20 text-zinc-200">
                    {label}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
            <motion.div
              className="h-full bg-gradient-to-r from-violet-500 to-purple-400"
              animate={{ width: ['0%', '100%'] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            />
          </div>
          <motion.div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
            <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
              <svg className="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </motion.div>
        </div>

        {/* Controls */}
        <div className="px-4 py-3 flex items-center gap-3 bg-gray-50 border-t border-gray-100">
          <div className="flex gap-1.5">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`w-7 h-7 rounded-md flex items-center justify-center ${i === 2 ? 'bg-violet-100' : 'bg-gray-100'}`}>
                <div className={`w-3 h-3 rounded-sm ${i === 2 ? 'bg-violet-500' : 'bg-gray-300'}`} />
              </div>
            ))}
          </div>
          <div className="flex-1 text-xs text-right">
            <span className="text-violet-600 font-medium">Generando slide 3/8…</span>
          </div>
        </div>
      </div>

      {/* Floating badges */}
      <motion.div
        className="absolute -left-6 top-1/4 bg-white gradient-border rounded-xl px-3 py-2 text-xs font-medium shadow-card"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="text-emerald-600 font-bold text-sm">✓ Listo en 12s</div>
        <div className="text-gray-400 text-[10px]">vs 3 horas manual</div>
      </motion.div>
      <motion.div
        className="absolute -right-6 bottom-1/4 bg-white gradient-border rounded-xl px-3 py-2 text-xs font-medium shadow-card"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      >
        <div className="text-violet-600 font-bold">★ Calidad 4.9/5</div>
        <div className="text-gray-400 text-[10px]">impulsado por IA</div>
      </motion.div>
    </motion.div>
  );
}

export default function Hero() {
  const { t }     = useLanguage();
  const phrases   = t.hero.phrases as unknown as string[];
  const typedText = useTypingAnimation(phrases, 55, 2200);
  const [count]   = useState(847);

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-20 px-4 overflow-hidden dot-grid">
      {/* Blobs de fondo */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-violet-100/70 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-0 w-[400px] h-[400px] bg-purple-100/50 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[300px] bg-indigo-100/40 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto w-full">
        {/* Badge */}
        <motion.div className="flex justify-center mb-8" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="badge">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            {t.hero.badge}
          </div>
        </motion.div>

        {/* Headline */}
        <motion.div className="text-center mb-6" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-[1.05] tracking-tight">
            <span className="text-[#1E1B4B]">{t.hero.headline1}</span>
            <br />
            <span className="text-gradient glow-text">{t.hero.headline2}</span>
            <br />
            <span className="text-[#1E1B4B]">{t.hero.headline3}</span>
          </h1>
        </motion.div>

        {/* Typing demo */}
        <motion.div className="flex justify-center mb-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.2 }}>
          <div className="bg-white border border-violet-100 rounded-xl px-5 py-3 text-sm text-gray-500 font-mono max-w-lg w-full text-center shadow-sm">
            <span className="text-gray-400">→ </span>
            <span className="text-violet-600">{typedText}</span>
            <span className="cursor" />
          </div>
        </motion.div>

        {/* Subheadline */}
        <motion.p
          className="text-center text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
        >
          {t.hero.subheadline}
        </motion.p>

        {/* CTAs */}
        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
        >
          <GlowButton size="xl" onClick={() => document.querySelector('#waitlist')?.scrollIntoView({ behavior: 'smooth' })} className="w-full sm:w-auto">
            {t.hero.ctaPrimary}
          </GlowButton>
          <GlowButton size="xl" variant="outline" className="w-full sm:w-auto" onClick={() => document.querySelector('#demo')?.scrollIntoView({ behavior: 'smooth' })}>
            {t.hero.ctaSecondary}
          </GlowButton>
        </motion.div>

        {/* Social proof */}
        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <div className="avatar-stack flex">
            {['#7c3aed', '#059669', '#dc2626', '#ea580c'].map((color, i) => (
              <div key={i} className="avatar flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: color }}>
                {['S', 'J', 'A', 'M'][i]}
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-500">
            <span className="text-[#1E1B4B] font-semibold">{count.toLocaleString()}+ </span>
            {t.hero.socialCount}
          </p>
          <div className="hidden sm:flex items-center gap-1 text-yellow-400">
            {[...Array(5)].map((_, i) => (
              <svg key={i} className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            ))}
            <span className="text-gray-400 text-sm ml-1">4.9</span>
          </div>
        </motion.div>

        {/* Video mockup */}
        <VideoMockup />

        {/* Trusted by */}
        <motion.div className="mt-16 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.8 }}>
          <p className="text-xs text-gray-400 uppercase tracking-widest mb-6">{t.hero.trustedBy}</p>
          <div className="flex flex-wrap items-center justify-center gap-8 opacity-25">
            {['Stripe', 'Linear', 'Vercel', 'Notion', 'Loom', 'Figma'].map(name => (
              <span key={name} className="text-gray-600 font-bold text-lg tracking-tight">{name}</span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div className="absolute bottom-8 left-1/2 -translate-x-1/2" animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }}>
        <div className="w-5 h-8 rounded-full border border-violet-200 flex items-start justify-center pt-1.5">
          <div className="w-1 h-2 rounded-full bg-violet-400" />
        </div>
      </motion.div>
    </section>
  );
}
