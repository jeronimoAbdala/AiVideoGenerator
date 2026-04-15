export type Lang = 'es' | 'en';

export const translations = {
  es: {
    nav: {
      benefits: 'Beneficios',
      demo:     'Demo',
      cta:      'Unirse →',
      lang:     'EN',
    },
    hero: {
      badge:      'Impulsado por Google Veo — Beta privada',
      headline1:  'Convertí cualquier idea en un',
      headline2:  'video profesional',
      headline3:  'en segundos.',
      subheadline:
        'Sin prompting. Sin edición de video. Sin conocimientos técnicos. Solo describí lo que necesitás y nuestra IA crea una presentación en video pulida automáticamente.',
      ctaPrimary:   'Acceso anticipado — Gratis',
      ctaSecondary: 'Ver demo',
      socialCount:  'personas ya en la lista',
      trustedBy:    'Usado por equipos de',
      phrases: [
        'informe de resultados trimestrales',
        'lanzamiento de producto',
        'pitch para inversores',
        'guía de onboarding del equipo',
        'brief de campaña de marketing',
        'actualización de estado del proyecto',
      ],
    },
    benefits: {
      badge:        'Beneficios',
      headline1:    'Construido para quienes',
      headline2:    'se mueven rápido.',
      subheadline:  'VeoGen no es solo más rápido — es una forma fundamentalmente diferente de comunicar ideas.',
      items: [
        {
          icon: '⚡',
          title: 'De idea a video en 60 segundos',
          description:
            'Dejá de perder horas en storyboards, guiones y edición. VeoGen reduce un flujo de 3 horas a menos de un minuto.',
          metric: '97%',
          metricLabel: 'reducción de tiempo',
        },
        {
          icon: '🧠',
          title: 'Sin curva de aprendizaje',
          description:
            'No necesitás habilidades de prompting ni experiencia en edición. Si podés describir lo que querés en una oración, podés crear contenido de video profesional.',
          metric: '0',
          metricLabel: 'horas de entrenamiento',
        },
        {
          icon: '🎬',
          title: 'Calidad de estudio',
          description:
            'Impulsado por Google Veo, la misma IA detrás del contenido de video más cinematográfico generado por IA. Cada output es pulido, coherente y listo para presentar.',
          metric: '4K',
          metricLabel: 'resolución',
        },
        {
          icon: '🔄',
          title: 'Iterá con observaciones',
          description:
            'No es exactamente lo que querías? Dejá feedback con marca de tiempo en cualquier frame y VeoGen regenera con tus notas aplicadas.',
          metric: '∞',
          metricLabel: 'revisiones gratis',
        },
        {
          icon: '👥',
          title: 'Multi-usuario para equipos',
          description:
            'Gestioná usuarios, rastreá el historial de generaciones y mantené la consistencia de marca en toda tu organización.',
          metric: 'Ilimitado',
          metricLabel: 'miembros del equipo',
        },
      ],
    },
    demo: {
      badge:       'Demo interactivo',
      headline:    'Miralo en acción.',
      subheadline: 'Elegí un caso de uso y observá cómo VeoGen convierte una descripción en una presentación en video completa.',
      promptLabel: 'Tu descripción',
      outputLabel: 'Resultado',
      outputReady: 'Listo',
      generate:    '✦ Generar video',
      generating:  'Generando video…',
      regenerate:  'Regenerar ↺',
      buildingVideo: 'Construyendo tu video…',
      videoPlaceholder: 'Tu video va a aparecer acá',
      steps: ['Analizando descripción…', 'Planificando estructura…', 'Renderizando video…'],
      disclaimer: 'Demo interactivo — los resultados reales son generados por Google Veo AI',
      cases: [
        {
          id: 'sales',
          label: 'Ventas',
          emoji: '💼',
          prompt:
            'Creá un pitch de ventas de 60 segundos para nuestra plataforma SaaS de analytics dirigida a CFOs de medianas empresas, destacando el ROI y la simplicidad de integración.',
          output: {
            title: 'Plataforma Analytics — Pitch CFO',
            duration: '0:58',
            slides: ['Problema', 'Nuestra Solución', 'ROI', 'Integración', 'CTA'],
            tags: ['Listo para ejecutivos', 'Basado en datos', 'Profesional'],
          },
        },
        {
          id: 'onboarding',
          label: 'Onboarding',
          emoji: '🎓',
          prompt:
            'Producí un video de onboarding de 90 segundos para nuevos ingenieros que se suman al equipo, cubriendo nuestro stack, proceso de deploy y cultura de code review.',
          output: {
            title: 'Onboarding Ingenieros — Bienvenida',
            duration: '1:32',
            slides: ['Bienvenida', 'Tech Stack', 'Deploy', 'Code Review', 'Próximos pasos'],
            tags: ['Claro', 'Atractivo', 'Con identidad del equipo'],
          },
        },
        {
          id: 'marketing',
          label: 'Marketing',
          emoji: '📣',
          prompt:
            'Generá un video de lanzamiento de producto para nuestra nueva app mobile, enfatizando las tres features principales y generando descargas con un CTA fuerte al final.',
          output: {
            title: 'Lanzamiento de Producto — App Mobile',
            duration: '1:15',
            slides: ['Hook', 'Feature 1', 'Feature 2', 'Feature 3', 'Descargalo ya'],
            tags: ['Alta energía', 'Orientado a conversión', 'Compartible'],
          },
        },
        {
          id: 'investor',
          label: 'Inversores',
          emoji: '📈',
          prompt:
            'Creá un update de inversores de 2 minutos mostrando los resultados del Q3: 40% de crecimiento en ingresos, $2M ARR, expansión a LATAM y el roadmap de Serie A.',
          output: {
            title: 'Update Inversores Q3',
            duration: '1:58',
            slides: ['Highlights', 'Crecimiento', 'ARR', 'Expansión LATAM', 'Serie A'],
            tags: ['Rico en datos', 'Listo para el board', 'Pulido'],
          },
        },
      ],
    },
    waitlist: {
      badge:      'Cupos limitados disponibles',
      headline1:  'Sé el primero en',
      headline2:  'crear sin límites.',
      subheadline:
        'Unite a la lista de espera hoy y obtené acceso anticipado exclusivo, tres meses gratis y contacto directo con nuestro equipo.',
      noCreditCard: 'Sin tarjeta de crédito.',
      noStrings:    'Sin compromisos.',
      perks: [
        { icon: '🚀', text: 'Primer acceso cuando lancemos' },
        { icon: '🎁', text: '3 meses gratis en el plan Pro' },
        { icon: '💬', text: 'Contacto directo con el equipo fundador' },
        { icon: '🏷️', text: 'Precio especial early adopter' },
      ],
      alreadyJoined: 'ya se unieron',
      formTitle:     'Reservá tu lugar',
      formSubtitle:  'Gratis. Sin spam. Cancelá cuando quieras.',
      namePlaceholder:  'Nombre (opcional)',
      emailPlaceholder: 'tu@empresa.com',
      emailLabel:       'Email de trabajo',
      submitIdle:       'Unirme a la lista — Gratis',
      submitLoading:    'Uniéndome…',
      successTitle:     '¡Ya estás adentro!',
      successSuffix:    'en la lista de espera',
      successEmail:     'Te vamos a escribir a',
      successEmailSuffix: 'cuando abra el acceso anticipado.',
      trust: ['Sin tarjeta de crédito', 'Sin spam', 'Cancelá cuando quieras'],
      terms:    'Términos',
      privacy:  'Privacidad',
      termsText: 'Al unirte aceptás nuestros',
      andText:   'y la',
    },
    footer: {
      tagline:  'Convertimos ideas en videos profesionales automáticamente. Sin prompting. Sin edición.',
      rights:   'Todos los derechos reservados.',
      builtWith: 'Creado con',
      usingVeo:  'usando Google Veo AI',
      privacy:   'Privacidad',
      terms:     'Términos',
    },
  },

  en: {
    nav: {
      benefits: 'Benefits',
      demo:     'Demo',
      cta:      'Join →',
      lang:     'ES',
    },
    hero: {
      badge:      'Powered by Google Veo — Now in private beta',
      headline1:  'Turn any idea into a',
      headline2:  'professional video',
      headline3:  'in seconds.',
      subheadline:
        'No prompting. No video editing. No technical expertise. Just describe what you need and our AI builds a polished, presentation-ready video automatically.',
      ctaPrimary:   'Get Early Access — Free',
      ctaSecondary: 'Watch Demo',
      socialCount:  'people already on the waitlist',
      trustedBy:    'Trusted by teams at',
      phrases: [
        'quarterly earnings report',
        'product launch announcement',
        'investor pitch deck',
        'team onboarding guide',
        'marketing campaign brief',
        'project status update',
      ],
    },
    benefits: {
      badge:        'Benefits',
      headline1:    'Built for people who',
      headline2:    'move fast.',
      subheadline:  "VeoGen isn't just faster — it's a fundamentally different way to communicate ideas.",
      items: [
        {
          icon: '⚡',
          title: 'From idea to video in 60 seconds',
          description:
            'Stop spending hours storyboarding, scripting, and editing. VeoGen collapses a 3-hour workflow into under a minute.',
          metric: '97%',
          metricLabel: 'time reduction',
        },
        {
          icon: '🧠',
          title: 'Zero learning curve',
          description:
            'No prompting skills, no video editing experience needed. If you can describe what you want in a sentence, you can create professional video content.',
          metric: '0',
          metricLabel: 'hours of training',
        },
        {
          icon: '🎬',
          title: 'Studio-quality output',
          description:
            "Powered by Google's Veo — the same AI behind some of the most cinematic AI video content ever produced.",
          metric: '4K',
          metricLabel: 'resolution',
        },
        {
          icon: '🔄',
          title: 'Iterate with observations',
          description:
            'Not quite right? Leave timestamped feedback on any frame and VeoGen regenerates with your exact notes applied.',
          metric: '∞',
          metricLabel: 'revisions, free',
        },
        {
          icon: '👥',
          title: 'Multi-user, built for teams',
          description:
            'Manage users, track generation history, and maintain brand consistency across your entire organization.',
          metric: 'Unlimited',
          metricLabel: 'team members',
        },
      ],
    },
    demo: {
      badge:       'Live Demo',
      headline:    'See it in action.',
      subheadline: 'Pick a use case below and watch VeoGen turn a description into a complete video presentation in seconds.',
      promptLabel: 'Your Prompt',
      outputLabel: 'Output',
      outputReady: 'Ready',
      generate:    '✦ Generate Video',
      generating:  'Generating video…',
      regenerate:  'Regenerate ↺',
      buildingVideo: 'Building your video…',
      videoPlaceholder: 'Your video will appear here',
      steps: ['Analyzing prompt…', 'Planning structure…', 'Rendering video…'],
      disclaimer: 'Interactive demo — real results are generated by Google Veo AI',
      cases: [
        {
          id: 'sales',
          label: 'Sales',
          emoji: '💼',
          prompt:
            'Create a 60-second sales pitch for our SaaS analytics platform targeting mid-market CFOs, highlighting ROI and integration simplicity.',
          output: {
            title: 'Analytics Platform — CFO Pitch',
            duration: '0:58',
            slides: ['Problem Statement', 'Our Solution', 'ROI Calculator', 'Integration', 'CTA'],
            tags: ['Executive-ready', 'Data-driven', 'Professional'],
          },
        },
        {
          id: 'onboarding',
          label: 'Onboarding',
          emoji: '🎓',
          prompt:
            "Produce a 90-second onboarding video for new engineers joining our team, covering our tech stack, deployment process, and code review culture.",
          output: {
            title: 'Engineer Onboarding — Welcome',
            duration: '1:32',
            slides: ['Welcome', 'Tech Stack', 'Deployment', 'Code Review', 'Next Steps'],
            tags: ['Clear', 'Engaging', 'Team-branded'],
          },
        },
        {
          id: 'marketing',
          label: 'Marketing',
          emoji: '📣',
          prompt:
            'Generate a product launch video for our new mobile app, emphasizing the three killer features and driving downloads with a strong end CTA.',
          output: {
            title: 'Product Launch — Mobile App',
            duration: '1:15',
            slides: ['Hook', 'Feature 1', 'Feature 2', 'Feature 3', 'Download Now'],
            tags: ['High-energy', 'Conversion-focused', 'Shareable'],
          },
        },
        {
          id: 'investor',
          label: 'Investor',
          emoji: '📈',
          prompt:
            "Build a 2-minute investor update showing Q3 results: 40% revenue growth, $2M ARR, expansion into LATAM, and Series A roadmap.",
          output: {
            title: 'Q3 Investor Update',
            duration: '1:58',
            slides: ['Highlights', 'Revenue Growth', 'ARR Milestone', 'LATAM Expansion', 'Series A'],
            tags: ['Data-rich', 'Board-ready', 'Polished'],
          },
        },
      ],
    },
    waitlist: {
      badge:      'Limited spots available',
      headline1:  'Be the first to',
      headline2:  'create without limits.',
      subheadline:
        'Join the waitlist today and get exclusive early access, three months free, and a direct line to our team.',
      noCreditCard: 'No credit card required.',
      noStrings:    'No strings attached.',
      perks: [
        { icon: '🚀', text: 'First access when we launch' },
        { icon: '🎁', text: '3 months free on Pro plan' },
        { icon: '💬', text: 'Direct line to our founding team' },
        { icon: '🏷️', text: 'Locked-in early-adopter pricing' },
      ],
      alreadyJoined: 'already joined',
      formTitle:     'Reserve your spot',
      formSubtitle:  'Join free. No spam. Unsubscribe anytime.',
      namePlaceholder:  'Name (optional)',
      emailPlaceholder: 'you@company.com',
      emailLabel:       'Work email',
      submitIdle:       'Join the Waitlist — Free',
      submitLoading:    'Joining…',
      successTitle:     "You're in!",
      successSuffix:    'on the waitlist',
      successEmail:     "We'll email you at",
      successEmailSuffix: 'when early access opens.',
      trust: ['No credit card', 'No spam ever', 'Cancel anytime'],
      terms:    'Terms',
      privacy:  'Privacy Policy',
      termsText: 'By joining you agree to our',
      andText:   'and',
    },
    footer: {
      tagline:  'Turning ideas into professional video presentations automatically. No prompting. No editing.',
      rights:   'All rights reserved.',
      builtWith: 'Built with',
      usingVeo:  'using Google Veo AI',
      privacy:   'Privacy',
      terms:     'Terms',
    },
  },
} as const;

// Canonical shape — matches ES (primary language)
export type Translations = typeof translations.es;
