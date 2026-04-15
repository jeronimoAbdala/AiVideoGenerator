'use client';

import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import AnimatedSection from './ui/AnimatedSection';

const TESTIMONIALS = [
  {
    quote:
      "I used to spend a full day building executive presentations. With VeoGen, I have a polished deck-quality video in under two minutes. It's genuinely magical.",
    author: 'Sarah K.',
    role: 'Marketing Director',
    company: 'Benchmark Capital',
    avatar: 'SK',
    color: '#7c3aed',
    stars: 5,
  },
  {
    quote:
      'Our content team went from producing 4 videos a week to 40. Same headcount, same quality bar, ten times the output. VeoGen is the only tool that actually delivered on that promise.',
    author: 'James R.',
    role: 'Head of Content',
    company: 'GrowthLoop',
    avatar: 'JR',
    color: '#059669',
    stars: 5,
  },
  {
    quote:
      "A client thought we'd hired a video production agency. We hadn't. We used VeoGen, built the presentation in 90 seconds, and walked away looking like rockstars.",
    author: 'Alexandra M.',
    role: 'Freelance Consultant',
    company: 'Self-employed',
    avatar: 'AM',
    color: '#dc2626',
    stars: 5,
  },
  {
    quote:
      "The observation-based refinement system is a game-changer. I leave notes at specific timestamps and the next version nails every single one. It's like having a video editor who actually listens.",
    author: 'Tom L.',
    role: 'VP of Sales',
    company: 'Nexus SaaS',
    avatar: 'TL',
    color: '#ea580c',
    stars: 5,
  },
  {
    quote:
      'We evaluated 6 AI video tools. VeoGen was the only one that produced output we were proud to send to customers on the first try, without any manual editing.',
    author: 'Priya S.',
    role: 'Product Manager',
    company: 'Mira AI',
    avatar: 'PS',
    color: '#0891b2',
    stars: 5,
  },
  {
    quote:
      "I'm not a technical person at all. VeoGen is the first AI tool I've used where I don't feel like I need a manual. You just say what you want. It just works.",
    author: 'Daniel W.',
    role: 'CEO',
    company: 'Brickwell Homes',
    avatar: 'DW',
    color: '#7c3aed',
    stars: 5,
  },
];

const STATS = [
  { value: '10,000+',  label: 'Videos generated' },
  { value: '4.9/5',   label: 'Average rating' },
  { value: '847+',    label: 'Waitlist members' },
  { value: '<90s',    label: 'Average generation time' },
];

function TestimonialCard({
  quote, author, role, company, avatar, color, stars, index, inView
}: typeof TESTIMONIALS[0] & { index: number; inView: boolean }) {
  return (
    <motion.div
      className="glass glass-hover rounded-2xl p-7 flex flex-col justify-between group"
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Stars */}
      <div className="flex gap-1 mb-5">
        {[...Array(stars)].map((_, i) => (
          <svg key={i} className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        ))}
      </div>

      {/* Quote */}
      <p className="text-sm text-zinc-300 leading-relaxed flex-1 mb-6">
        &ldquo;{quote}&rdquo;
      </p>

      {/* Author */}
      <div className="flex items-center gap-3 pt-5 border-t border-white/6">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
          style={{ backgroundColor: color }}
        >
          {avatar}
        </div>
        <div>
          <div className="text-sm font-semibold text-white">{author}</div>
          <div className="text-xs text-zinc-500">{role} · {company}</div>
        </div>
      </div>
    </motion.div>
  );
}

export default function SocialProof() {
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="social-proof" ref={ref} className="relative py-28 px-4">
      {/* Center glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-500/4 to-transparent pointer-events-none" />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <AnimatedSection className="text-center mb-16">
          <div className="badge mb-5 inline-flex">Social Proof</div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white mb-5">
            People love{' '}
            <span className="text-gradient">what they build.</span>
          </h2>
          <p className="text-zinc-400 text-lg max-w-xl mx-auto">
            Beta users across sales, marketing, and ops are already creating videos
            that would have taken days — in under two minutes.
          </p>
        </AnimatedSection>

        {/* Stats bar */}
        <motion.div
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-14"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="glass rounded-xl p-6 text-center border border-white/8"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: i * 0.1, duration: 0.5 }}
            >
              <div className="text-3xl font-black text-gradient mb-1">{stat.value}</div>
              <div className="text-xs text-zinc-500 font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Testimonials grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <TestimonialCard key={t.author} {...t} index={i} inView={inView} />
          ))}
        </div>

        {/* Media logos (as-seen-on) */}
        <AnimatedSection delay={0.3} className="mt-16 text-center">
          <p className="text-xs text-zinc-600 uppercase tracking-widest mb-6">
            Featured in
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 opacity-20 hover:opacity-30 transition-opacity">
            {['Product Hunt', 'TechCrunch', 'The Verge', 'Wired', 'Forbes AI'].map(name => (
              <span key={name} className="text-zinc-200 font-bold text-sm tracking-tight">
                {name}
              </span>
            ))}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}
