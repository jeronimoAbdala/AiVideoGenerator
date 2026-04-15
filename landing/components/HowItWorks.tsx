'use client';

import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import AnimatedSection from './ui/AnimatedSection';

const STEPS = [
  {
    number: '01',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
      </svg>
    ),
    title: 'Describe your topic',
    description:
      'Tell us what your presentation is about in plain English. No special commands, no technical jargon — just speak naturally about what you need.',
    detail: 'e.g. "Q3 sales report highlighting 40% growth and top-performing regions"',
    color: 'from-violet-500 to-purple-600',
    glow: 'shadow-[0_0_40px_rgba(124,58,237,0.2)]',
  },
  {
    number: '02',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
      </svg>
    ),
    title: 'AI builds everything',
    description:
      'Our system powered by Google Veo crafts a complete video presentation — visuals, narration, motion, pacing — all optimised for your audience and message.',
    detail: 'Usually takes 60–120 seconds to generate a full video',
    color: 'from-blue-500 to-violet-500',
    glow: 'shadow-[0_0_40px_rgba(99,102,241,0.2)]',
  },
  {
    number: '03',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
      </svg>
    ),
    title: 'Download and share',
    description:
      'Your video is ready to present, share, or embed. Download in HD, iterate with one-click refinements, or publish directly to your audience.',
    detail: 'MP4 export · Version history · One-click regeneration',
    color: 'from-emerald-500 to-teal-500',
    glow: 'shadow-[0_0_40px_rgba(16,185,129,0.15)]',
  },
];

export default function HowItWorks() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView     = useInView(sectionRef, { once: true, margin: '-100px' });

  return (
    <section id="how-it-works" ref={sectionRef} className="relative py-28 px-4 overflow-hidden">
      {/* Section glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-500/3 to-transparent pointer-events-none" />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <AnimatedSection className="text-center mb-20">
          <div className="badge mb-5 inline-flex">How It Works</div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white mb-5">
            Three steps.{' '}
            <span className="text-gradient">Zero complexity.</span>
          </h2>
          <p className="text-zinc-400 text-lg max-w-xl mx-auto">
            We stripped away everything that slows you down. No learning curve,
            no Prompt Engineering PhD required.
          </p>
        </AnimatedSection>

        {/* Steps */}
        <div className="relative">
          {/* Connector line (desktop) */}
          <div className="hidden lg:block absolute top-16 left-[16.66%] right-[16.66%] h-px step-line" />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 40 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.65, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="relative group"
              >
                <div className={`glass glass-hover rounded-2xl p-8 h-full ${step.glow} transition-all duration-300`}>
                  {/* Step number (background) */}
                  <div className="absolute top-4 right-6 text-7xl font-black text-white/[0.03] select-none pointer-events-none">
                    {step.number}
                  </div>

                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center text-white mb-6 shadow-glow-sm group-hover:scale-110 transition-transform duration-300`}>
                    {step.icon}
                  </div>

                  {/* Step label */}
                  <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-2">
                    Step {step.number}
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>

                  {/* Description */}
                  <p className="text-zinc-400 text-sm leading-relaxed mb-4">{step.description}</p>

                  {/* Detail pill */}
                  <div className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500 bg-white/[0.04] border border-white/6 rounded-lg px-3 py-1.5">
                    <span className="w-1 h-1 rounded-full bg-violet-400 flex-shrink-0" />
                    {step.detail}
                  </div>
                </div>

                {/* Arrow between steps (mobile) */}
                {i < STEPS.length - 1 && (
                  <div className="lg:hidden flex justify-center my-4 text-zinc-700">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 16l-6-6h12z" />
                    </svg>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom stat */}
        <AnimatedSection delay={0.4} className="mt-16 text-center">
          <div className="inline-flex items-center gap-3 glass rounded-2xl px-6 py-4 border border-white/8">
            <div className="text-3xl font-black text-gradient">10x</div>
            <div className="text-left">
              <div className="text-sm font-semibold text-white">faster than traditional tools</div>
              <div className="text-xs text-zinc-500">Average time savings reported by beta users</div>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}
