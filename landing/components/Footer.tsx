'use client';

import { useLanguage } from '@/lib/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();
  const f     = t.footer;
  const year  = new Date().getFullYear();

  return (
    <footer className="relative border-t border-violet-100 py-10 px-4 bg-white">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">

        {/* Brand */}
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-sm">
            <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" />
            </svg>
          </div>
          <span className="font-bold text-[#1E1B4B] tracking-tight">
            Veo<span className="text-violet-600">Gen</span>
          </span>
        </div>

        {/* Copyright */}
        <p className="text-xs text-gray-400">
          © {year} VeoGen. {f.rights}
        </p>

        {/* Legal links + built with */}
        <div className="flex items-center gap-5 text-xs text-gray-400">
          <a href="#" className="hover:text-violet-600 transition-colors">{f.privacy}</a>
          <a href="#" className="hover:text-violet-600 transition-colors">{f.terms}</a>
          <span className="flex items-center gap-1">
            {f.builtWith}
            <svg className="w-3 h-3 text-red-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
            </svg>
            {f.usingVeo}
          </span>
        </div>

      </div>
    </footer>
  );
}
