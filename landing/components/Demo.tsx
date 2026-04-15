'use client';

import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useRef, useState } from 'react';
import AnimatedSection from './ui/AnimatedSection';
import GlowButton from './ui/GlowButton';
import { useLanguage } from '@/lib/LanguageContext';

export default function Demo() {
  const { t }   = useLanguage();
  const cases   = t.demo.cases as unknown as typeof t.demo.cases;
  const [selected,   setSelected]   = useState(0);
  const [generating, setGenerating] = useState(false);
  const [generated,  setGenerated]  = useState(false);
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  function handleGenerate() {
    setGenerating(true);
    setGenerated(false);
    setTimeout(() => { setGenerating(false); setGenerated(true); }, 2200);
  }

  function handleSelect(idx: number) {
    setSelected(idx);
    setGenerated(false);
  }

  const current = cases[selected];

  return (
    <section id="demo" ref={ref} className="relative py-24 px-4 overflow-hidden bg-white">
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[500px] h-[600px] bg-violet-50/80 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <AnimatedSection className="text-center mb-12">
          <div className="badge mb-5 inline-flex">{t.demo.badge}</div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[#1E1B4B] mb-4">
            {t.demo.headline}
          </h2>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            {t.demo.subheadline}
          </p>
        </AnimatedSection>

        {/* Use case tabs */}
        <motion.div
          className="flex flex-wrap gap-2 justify-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {cases.map((uc, idx) => (
            <button
              key={uc.id}
              onClick={() => handleSelect(idx)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border ${
                selected === idx
                  ? 'bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-200'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-violet-300 hover:text-violet-700 hover:bg-violet-50'
              }`}
            >
              <span>{uc.emoji}</span>
              {uc.label}
            </button>
          ))}
        </motion.div>

        {/* Demo panel */}
        <motion.div
          className="bg-white gradient-border rounded-2xl overflow-hidden shadow-card"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[460px]">
            {/* Input */}
            <div className="p-7 border-b lg:border-b-0 lg:border-r border-gray-100 flex flex-col">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-2 h-2 rounded-full bg-gray-300" />
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{t.demo.promptLabel}</span>
              </div>

              <div className="flex-1 bg-gray-50 rounded-xl border border-gray-100 p-5 mb-5 relative">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={selected}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-sm text-gray-600 leading-relaxed font-mono"
                  >
                    {current.prompt}
                  </motion.p>
                </AnimatePresence>
                <div className="absolute bottom-3 right-3 text-[10px] text-gray-300">
                  {current.prompt.length} chars
                </div>
              </div>

              <GlowButton size="lg" className="w-full" onClick={handleGenerate} loading={generating} disabled={generating}>
                {generating ? t.demo.generating : generated ? t.demo.regenerate : t.demo.generate}
              </GlowButton>

              {generating && (
                <motion.div className="mt-4 space-y-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  {(t.demo.steps as unknown as string[]).map((step, i) => (
                    <motion.div
                      key={step}
                      className="flex items-center gap-2 text-xs text-gray-400"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.6 }}
                    >
                      <motion.div
                        className="w-3 h-3 rounded-full border border-violet-400"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      {step}
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>

            {/* Output */}
            <div className="p-7 flex flex-col">
              <div className="flex items-center gap-2 mb-5">
                <div className={`w-2 h-2 rounded-full ${generated ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  {generated ? t.demo.outputReady : t.demo.outputLabel}
                </span>
              </div>

              <AnimatePresence mode="wait">
                {!generated && !generating ? (
                  <motion.div
                    key="empty"
                    className="flex-1 rounded-xl border-2 border-dashed border-gray-100 flex items-center justify-center"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  >
                    <div className="text-center">
                      <div className="text-4xl mb-3 opacity-20">🎬</div>
                      <p className="text-sm text-gray-300">{t.demo.videoPlaceholder}</p>
                    </div>
                  </motion.div>
                ) : generating ? (
                  <motion.div
                    key="loading"
                    className="flex-1 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  >
                    <div className="text-center">
                      <motion.div
                        className="w-14 h-14 rounded-full border-2 border-violet-200 border-t-violet-500 mx-auto mb-4"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      <p className="text-sm text-gray-500">{t.demo.buildingVideo}</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="output"
                    className="flex-1 flex flex-col"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                  >
                    {/* Video mockup */}
                    <div className="aspect-video bg-gradient-to-br from-[#1a0e35] to-[#0d0820] rounded-xl border border-violet-200 relative overflow-hidden mb-4 scanlines">
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <div className="w-16 h-1 bg-gradient-to-r from-violet-500 to-purple-400 rounded mb-3" />
                        <div className="text-white font-bold text-center text-sm px-4">{current.output.title}</div>
                        <div className="text-violet-300 text-xs mt-1">IA · {current.output.duration}</div>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-purple-400" />
                      <div className="absolute top-3 right-3">
                        <div className="flex items-center gap-1 bg-red-500/90 text-white text-[9px] font-bold px-2 py-0.5 rounded">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                          LIVE
                        </div>
                      </div>
                    </div>

                    {/* Slide list */}
                    <div className="flex gap-2 flex-wrap mb-3">
                      {(current.output.slides as unknown as string[]).map((slide, i) => (
                        <motion.div
                          key={slide}
                          className="text-[11px] bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5 text-gray-500 font-medium"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.06 }}
                        >
                          {i + 1}. {slide}
                        </motion.div>
                      ))}
                    </div>

                    {/* Tags */}
                    <div className="flex gap-2 flex-wrap">
                      {(current.output.tags as unknown as string[]).map(tag => (
                        <span key={tag} className="text-[10px] bg-violet-50 border border-violet-200 text-violet-600 rounded-full px-2.5 py-1 font-semibold">
                          ✓ {tag}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        <p className="text-center text-xs text-gray-300 mt-4">{t.demo.disclaimer}</p>
      </div>
    </section>
  );
}
