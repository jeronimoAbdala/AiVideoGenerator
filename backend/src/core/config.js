// __dirname = backend/src/core  →  ../../../.env = project root .env
require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });

function required(name) {
  const val = process.env[name];
  if (!val) throw new Error(`Missing required env var: ${name}`);
  return val;
}

function optional(name, fallback = '') {
  return process.env[name] || fallback;
}

const config = {
  port:         parseInt(optional('PORT', '3001'), 10),
  jwtSecret:    optional('JWT_SECRET', 'dev-secret-change-in-prod'),
  adminEmail:   optional('ADMIN_EMAIL', 'admin@veo.local'),
  adminPassword: optional('ADMIN_PASSWORD', 'admin123'),


  gemini: {
    apiKey: optional('GEMINI_API_KEY')
  },

  frontendUrl: optional('FRONTEND_URL', 'http://localhost:5173'),
  apiUrl:      optional('API_URL', process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : `http://localhost:${optional('PORT', '3001')}`),

  isDev: process.env.NODE_ENV !== 'production'
};

module.exports = config;
