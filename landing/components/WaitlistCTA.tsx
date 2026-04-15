'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import GlowButton from './ui/GlowButton';
import AnimatedSection from './ui/AnimatedSection';
import { useLanguage } from '@/lib/LanguageContext';

type State = 'idle' | 'loading' | 'success' | 'error';

export default function WaitlistCTA() {
  const { t }  = useLanguage();
  const wt     = t.waitlist;
  const [email,    setEmail]    = useState('');
  const [name,     setName]     = useState('');
  const [state,    setState]    = useState<State>('idle');
  const [message,  setMessage]  = useState('');
  const [position, setPosition] = useState<number | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || state === 'loading') return;

    setState('loading');
    try {
      const res  = await fetch('/api/waitlist', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email: email.trim(), name: name.trim() }),
      });
      const data = await res.json();

      if (!res.ok && !data.ok) {
        setState('error');
        setMessage(data.error || 'Algo salió mal. Por favor intentá de nuevo.');
      } else {
        setState('success');
        setMessage(data.message);
        if (data.position) setPosition(data.position);
      }
    } catch {
      setState('error');
      setMessage('Error de red — revisá tu conexión e intentá de nuevo.');
    }
  }

  return (
    <section id="waitlist" className="relative py-24 px-4 overflow-hidden section-alt">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-50/50 to-transparent pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-violet-100/30 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">

          {/* Left: copy */}
          <AnimatedSection>
            <div className="badge mb-6 inline-flex">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              {wt.badge}
            </div>

            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#1E1B4B] mb-5 leading-tight">
              {wt.headline1}{' '}
              <span className="text-gradient">{wt.headline2}</span>
            </h2>

            <p className="text-gray-500 text-base leading-relaxed mb-8">
              {wt.subheadline}
              <br /><br />
              <span className="text-[#1E1B4B] font-medium">{wt.noCreditCard}</span>{' '}
              {wt.noStrings}
            </p>

            {/* Perks */}
            <div className="space-y-3 mb-8">
              {(wt.perks as unknown as Array<{ icon: string; text: string }>).map((perk, i) => (
                <motion.div
                  key={perk.text}
                  className="flex items-center gap-3"
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <div className="w-8 h-8 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center text-base flex-shrink-0">
                    {perk.icon}
                  </div>
                  <span className="text-sm text-gray-600">{perk.text}</span>
                </motion.div>
              ))}
            </div>

            {/* Counter */}
            <div className="flex items-center gap-3 bg-white rounded-xl px-5 py-3 border border-violet-100 w-fit shadow-sm">
              <div className="flex -space-x-2">
                {['#7c3aed', '#059669', '#dc2626', '#ea580c', '#0891b2'].map((c, i) => (
                  <div
                    key={i}
                    className="w-7 h-7 rounded-full border-2 border-[#F5F3FF] flex items-center justify-center text-white text-[9px] font-bold"
                    style={{ backgroundColor: c }}
                  >
                    {['SK', 'JR', 'AM', 'TL', 'PS'][i]}
                  </div>
                ))}
              </div>
              <div className="text-sm">
                <span className="text-[#1E1B4B] font-bold">847+</span>{' '}
                <span className="text-gray-400">{wt.alreadyJoined}</span>
              </div>
            </div>
          </AnimatedSection>

          {/* Right: form */}
          <AnimatedSection delay={0.15} direction="left">
            <div className="bg-white gradient-border rounded-2xl p-8 shadow-card">
              <AnimatePresence mode="wait">
                {state === 'success' ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-8"
                  >
                    <motion.div
                      className="w-20 h-20 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mx-auto mb-6"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    >
                      <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </motion.div>
                    <h3 className="text-2xl font-bold text-[#1E1B4B] mb-2">{wt.successTitle}</h3>
                    <p className="text-gray-500 text-sm mb-4">{message}</p>
                    {position && (
                      <div className="inline-flex items-center gap-2 badge text-sm px-5 py-2">
                        #{position} {wt.successSuffix}
                      </div>
                    )}
                    <p className="text-xs text-gray-400 mt-6">
                      {wt.successEmail}{' '}
                      <span className="text-violet-600">{email}</span>{' '}
                      {wt.successEmailSuffix}
                    </p>
                  </motion.div>
                ) : (
                  <motion.form key="form" onSubmit={handleSubmit} initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <h3 className="text-xl font-bold text-[#1E1B4B] mb-1">{wt.formTitle}</h3>
                    <p className="text-sm text-gray-400 mb-7">{wt.formSubtitle}</p>

                    <div className="space-y-4">
                      <input
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder={wt.namePlaceholder}
                        className="input-glow w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-[#1E1B4B] placeholder-gray-400 transition-all duration-200 focus:bg-white"
                      />

                      <div>
                        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                          {wt.emailLabel} <span className="text-violet-500">*</span>
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          placeholder={wt.emailPlaceholder}
                          required
                          className="input-glow w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-[#1E1B4B] placeholder-gray-400 transition-all duration-200 focus:bg-white"
                        />
                      </div>

                      {state === 'error' && (
                        <motion.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
                        >
                          {message}
                        </motion.p>
                      )}

                      <GlowButton type="submit" size="lg" className="w-full mt-2" loading={state === 'loading'} disabled={state === 'loading'}>
                        {state === 'loading' ? wt.submitLoading : wt.submitIdle}
                      </GlowButton>

                      <p className="text-center text-[11px] text-gray-400">
                        {wt.termsText}{' '}
                        <a href="#" className="text-gray-500 hover:text-violet-600 underline">{wt.terms}</a>{' '}
                        {wt.andText}{' '}
                        <a href="#" className="text-gray-500 hover:text-violet-600 underline">{wt.privacy}</a>.
                      </p>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>

            {/* Trust signals */}
            <div className="mt-4 flex items-center justify-center gap-5 text-[11px] text-gray-400">
              {(wt.trust as unknown as string[]).map(tr => (
                <span key={tr} className="flex items-center gap-1">
                  <span className="text-violet-400">✓</span> {tr}
                </span>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
}
