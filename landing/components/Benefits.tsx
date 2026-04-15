'use client';

import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import AnimatedSection from './ui/AnimatedSection';
import { useLanguage } from '@/lib/LanguageContext';

function BenefitCard({
  icon, title, description, metric, metricLabel, col, index, inView,
}: {
  icon: string; title: string; description: string; metric: string;
  metricLabel: string; col: string; index: number; inView: boolean;
}) {
  return (
    <motion.div
      className={`bg-white gradient-border rounded-2xl p-8 flex flex-col justify-between group shadow-card hover:shadow-[0_4px_24px_rgba(124,58,237,0.12)] transition-shadow duration-300 ${col}`}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <div>
        <div className="text-3xl mb-5 group-hover:scale-110 transition-transform duration-300 origin-left">
          {icon}
        </div>
        <h3 className="text-lg font-bold text-[#1E1B4B] mb-3">{title}</h3>
        <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
      </div>
      <div className="mt-8 pt-6 border-t border-violet-50 flex items-end gap-2">
        <span className="text-4xl font-black text-gradient">{metric}</span>
        <span className="text-sm text-gray-400 mb-1">{metricLabel}</span>
      </div>
    </motion.div>
  );
}

export default function Benefits() {
  const { t }  = useLanguage();
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section id="benefits" ref={ref} className="relative py-24 px-4 section-alt">
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-violet-100/40 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-6xl mx-auto">
        <AnimatedSection className="text-center mb-14">
          <div className="badge mb-5 inline-flex">{t.benefits.badge}</div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[#1E1B4B] mb-5">
            {t.benefits.headline1}{' '}
            <span className="text-gradient">{t.benefits.headline2}</span>
          </h2>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            {t.benefits.subheadline}
          </p>
        </AnimatedSection>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 auto-rows-auto">
          {t.benefits.items.map((b, i) => (
            <BenefitCard
              key={b.title}
              {...b}
              col={i === 0 ? 'lg:col-span-2' : i === 4 ? 'lg:col-span-2' : ''}
              index={i}
              inView={inView}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
