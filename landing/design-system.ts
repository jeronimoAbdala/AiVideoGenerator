/**
 * VeoGen — Design System
 * Paleta de colores, tipografía y tokens de diseño.
 *
 * Tema: Claro / Light
 * Fuente principal: Inter (Google Fonts)
 */

// ─── Colores ──────────────────────────────────────────────────────────────────

export const colors = {
  // Fondos
  bgPrimary:   '#FAFAFA',   // Fondo principal — blanco cálido
  bgSecondary: '#F5F3FF',   // Secciones alternas — violeta muy suave
  bgCard:      '#FFFFFF',   // Tarjetas y paneles
  bgCardHover: '#F9F7FF',   // Tarjeta al hover

  // Textos
  textPrimary:  '#1E1B4B',  // Headings — violeta muy oscuro
  textBody:     '#374151',  // Cuerpo de texto
  textMuted:    '#6B7280',  // Texto secundario / hints
  textSubtle:   '#9CA3AF',  // Texto muy tenue / labels

  // Marca — Violeta
  brand:        '#7C3AED',  // Violeta principal
  brandHover:   '#6D28D9',  // Violeta hover (más oscuro)
  brandLight:   '#A78BFA',  // Violeta claro — acentos
  brandUltraLight: '#EDE9FE', // Violeta ultralight — fondos de chips/badges
  brandGlow:    'rgba(124, 58, 237, 0.20)', // Glow suave

  // Bordes
  border:       'rgba(0, 0, 0, 0.08)',          // Borde neutro
  borderBrand:  'rgba(124, 58, 237, 0.20)',     // Borde con acento violeta
  borderHover:  'rgba(124, 58, 237, 0.45)',     // Borde hover

  // Estados
  success:  '#059669',
  error:    '#DC2626',
  warning:  '#D97706',
  info:     '#0891B2',

  // Gradientes (como strings CSS)
  gradientBrand:
    'linear-gradient(135deg, #7C3AED 0%, #A78BFA 50%, #C4B5FD 100%)',
  gradientText:
    'linear-gradient(135deg, #7C3AED 0%, #A78BFA 60%, #EC4899 100%)',
  gradientHero:
    'linear-gradient(180deg, #F5F3FF 0%, #FAFAFA 100%)',
} as const;

// ─── Tipografía ───────────────────────────────────────────────────────────────

export const typography = {
  // Familia de fuentes
  fontPrimary: "'Inter', system-ui, -apple-system, sans-serif",

  // Google Fonts URL
  fontUrl:
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap',

  // Escala de tamaños (en rem)
  size: {
    xs:   '0.75rem',   //  12px
    sm:   '0.875rem',  //  14px
    base: '1rem',      //  16px
    lg:   '1.125rem',  //  18px
    xl:   '1.25rem',   //  20px
    '2xl': '1.5rem',   //  24px
    '3xl': '1.875rem', //  30px
    '4xl': '2.25rem',  //  36px
    '5xl': '3rem',     //  48px
    '6xl': '3.75rem',  //  60px
    '7xl': '4.5rem',   //  72px
  },

  // Pesos
  weight: {
    light:    300,
    regular:  400,
    medium:   500,
    semibold: 600,
    bold:     700,
    extrabold: 800,
    black:    900,
  },

  // Interlineado
  leading: {
    tight:   1.1,
    snug:    1.25,
    normal:  1.5,
    relaxed: 1.625,
    loose:   2,
  },

  // Tracking
  tracking: {
    tight:  '-0.025em',
    normal: '0em',
    wide:   '0.025em',
    wider:  '0.05em',
    widest: '0.1em',
  },
} as const;

// ─── Espaciado ────────────────────────────────────────────────────────────────

export const spacing = {
  sectionY:     'py-20 md:py-28',   // Padding vertical de secciones
  containerMax: 'max-w-6xl',        // Ancho máximo del contenedor
  containerPad: 'px-4 sm:px-6',    // Padding horizontal
} as const;

// ─── Radios y sombras ─────────────────────────────────────────────────────────

export const effects = {
  radiusCard:   'rounded-2xl',
  radiusButton: 'rounded-xl',
  radiusBadge:  'rounded-full',

  shadowCard:   '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(124,58,237,0.08)',
  shadowCardHover: '0 4px 24px rgba(124,58,237,0.15), 0 1px 4px rgba(0,0,0,0.05)',
  shadowGlow:   '0 0 0 1px rgba(124,58,237,0.3), 0 0 24px rgba(124,58,237,0.15)',
  shadowButton: '0 4px 14px rgba(124,58,237,0.35)',
} as const;

export default { colors, typography, spacing, effects };
