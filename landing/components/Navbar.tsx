'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import GlowButton from './ui/GlowButton';
import { useLanguage } from '@/lib/LanguageContext';

export default function Navbar() {
  const [scrolled,  setScrolled]  = useState(false);
  const [menuOpen,  setMenuOpen]  = useState(false);
  const { t, lang, setLang }      = useLanguage();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const links = [
    { label: t.nav.benefits, href: '#benefits' },
    { label: t.nav.demo,     href: '#demo' },
  ];

  function scrollTo(href: string) {
    setMenuOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-xl border-b border-violet-100 shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <a
          href="#"
          className="flex items-center gap-2 group"
          onClick={e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-md group-hover:shadow-lg group-hover:shadow-violet-200 transition-all duration-300">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
            </svg>
          </div>
          <span className="font-bold text-[#1E1B4B] text-lg tracking-tight">
            Veo<span className="text-violet-600">Gen</span>
          </span>
        </a>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {links.map(link => (
            <button
              key={link.href}
              onClick={() => scrollTo(link.href)}
              className="px-4 py-2 text-sm text-gray-600 hover:text-violet-700 rounded-lg hover:bg-violet-50 transition-all duration-200 font-medium"
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* Right side: lang toggle + CTA */}
        <div className="hidden md:flex items-center gap-3">
          {/* Language toggle */}
          <button
            onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
            className="px-3 py-1.5 text-xs font-bold text-gray-500 hover:text-violet-700 rounded-lg border border-gray-200 hover:border-violet-300 hover:bg-violet-50 transition-all duration-200 tracking-wider"
          >
            {t.nav.lang}
          </button>
          <GlowButton size="sm" onClick={() => scrollTo('#waitlist')}>
            {t.nav.cta}
          </GlowButton>
        </div>

        {/* Mobile burger */}
        <button
          className="md:hidden p-2 text-gray-500 hover:text-violet-700 transition-colors"
          onClick={() => setMenuOpen(v => !v)}
          aria-label="Toggle menu"
        >
          <div className="w-5 h-4 flex flex-col justify-between">
            <span className={`block h-0.5 bg-current transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
            <span className={`block h-0.5 bg-current transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`} />
            <span className={`block h-0.5 bg-current transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-[9px]' : ''}`} />
          </div>
        </button>
      </nav>

      {/* Mobile menu */}
      <motion.div
        initial={false}
        animate={{ height: menuOpen ? 'auto' : 0, opacity: menuOpen ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="md:hidden overflow-hidden bg-white/95 backdrop-blur-xl border-b border-violet-100"
      >
        <div className="px-4 py-4 space-y-1">
          {links.map(link => (
            <button
              key={link.href}
              onClick={() => scrollTo(link.href)}
              className="block w-full text-left px-4 py-3 text-sm text-gray-600 hover:text-violet-700 rounded-lg hover:bg-violet-50 transition-all duration-200 font-medium"
            >
              {link.label}
            </button>
          ))}
          <div className="pt-2 flex gap-2">
            <button
              onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
              className="px-3 py-2 text-xs font-bold text-gray-500 border border-gray-200 rounded-lg hover:border-violet-300 hover:bg-violet-50 transition-all"
            >
              {t.nav.lang}
            </button>
            <GlowButton size="sm" className="flex-1" onClick={() => scrollTo('#waitlist')}>
              {t.nav.cta}
            </GlowButton>
          </div>
        </div>
      </motion.div>
    </motion.header>
  );
}
