require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const path         = require('path');
const express      = require('express');
const cors         = require('cors');
const config       = require('../core/config');
const poller       = require('../infrastructure/generationPoller');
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
app.listen(config.port, () => {
  console.log(`✓ Server running on http://localhost:${config.port}`);
  poller.start();
});

module.exports = app;
