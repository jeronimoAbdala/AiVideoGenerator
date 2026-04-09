require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const path         = require('path');
const express      = require('express');
const cors         = require('cors');
const config       = require('../core/config');
const poller       = require('../infrastructure/generationPoller');
const ensureAdmin  = require('../infrastructure/db/ensureAdmin');
const { createWorker } = require('../infrastructure/queue/generationWorker');
const authenticate = require('./middleware/authenticate');
const requireAdmin = require('./middleware/requireAdmin');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: config.frontendUrl, credentials: true }));
app.use(express.json());

// ── Static: uploaded images ───────────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, '../../data/uploads')));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_, res) => res.json({ ok: true, ts: new Date().toISOString() }));

// ── Public routes (no auth) ───────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));

// ── Apply auth to all remaining /api routes ───────────────────────────────────
app.use('/api', authenticate);

// ── Protected routes ──────────────────────────────────────────────────────────
app.use('/api/presentations', require('./routes/presentations'));
app.use('/api/generations',   require('./routes/generations'));
app.use('/api',               require('./routes/observations'));
app.use('/api/users',         requireAdmin, require('./routes/users'));
app.use('/api/audit',         require('./routes/audit'));
app.use('/api/templates',     require('./routes/templates'));

// ── Legacy routes (still useful: usage tracker, providers, settings) ──────────
app.use('/api/jobs',      require('../../routes/jobs'));
app.use('/api/videos',    require('../../routes/videos'));
app.use('/api/upload',    require('../../routes/upload'));
app.use('/api/providers', require('../../routes/providers'));
app.use('/api/settings',  require('../../routes/settings'));
app.use('/api/usage',     require('../../routes/usage'));

// ── Catch unmatched API routes ────────────────────────────────────────────────
app.use('/api', (req, res) => res.status(404).json({ error: `No route: ${req.method} ${req.path}` }));

app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(config.port, async () => {
  console.log(`✓ Server running on http://localhost:${config.port}`);
  await ensureAdmin().catch(err => console.error('[ensureAdmin]', err.message));
  // Start BullMQ worker only when Redis is configured
  if (process.env.REDIS_URL) {
    try {
      createWorker();
    } catch (err) {
      console.warn('[queue] Worker failed to start:', err.message);
    }
  } else {
    console.log('[queue] REDIS_URL not set — using direct Veo submission (no queue)');
  }
  poller.start();
});

module.exports = app;
