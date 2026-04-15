import type { Metadata, Viewport } from 'next';
import './globals.css';
import ScrollProgress from '@/components/ScrollProgress';
import CursorGlow    from '@/components/CursorGlow';
import { LanguageProvider } from '@/lib/LanguageContext';

export const metadata: Metadata = {
  title: 'VeoGen — Presentaciones en Video con IA, al instante',
  description:
    'Dejá de perder horas editando videos. VeoGen convierte tus ideas en presentaciones de video profesionales automáticamente — sin prompting, sin habilidades técnicas.',
  keywords: [
    'generación de video con IA',
    'automatización de presentaciones',
    'video IA',
    'Veo',
    'video sin código',
    'presentaciones IA',
  ],
  authors: [{ name: 'VeoGen' }],
  openGraph: {
    title: 'VeoGen — Presentaciones en Video con IA, al instante',
    description:
      'Convertí tus ideas en presentaciones de video profesionales automáticamente. Sin prompting. Sin edición.',
    type: 'website',
    locale: 'es_AR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VeoGen — Presentaciones en Video con IA, al instante',
    description:
      'Convertí tus ideas en presentaciones de video profesionales automáticamente. Sin prompting. Sin edición.',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#7C3AED',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#FAFAFA] text-[#374151] antialiased overflow-x-hidden">
        <LanguageProvider>
          <ScrollProgress />
          <CursorGlow />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
