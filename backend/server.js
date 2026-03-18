// __dirname = backend/  →  ../.env = project root .env
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const express = require('express');
const path = require('path');
const corsMiddleware = require('./middleware/cors');
const errorHandler = require('./middleware/errorHandler');
const jobQueue = require('./services/jobQueue');

const app = express();
const config = require('./config');

app.use(corsMiddleware);
app.use(express.json());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'data/uploads')));

// MVP routes
app.use('/api/auth',          require('./src/presentation/routes/auth'));
app.use('/api/presentations', require('./src/presentation/routes/presentations'));
app.use('/api/generations',   require('./src/presentation/routes/generations'));
app.use('/api',               require('./src/presentation/routes/observations'));

// Legacy routes
app.use('/api/jobs',      require('./routes/jobs'));
app.use('/api/videos',    require('./routes/videos'));
app.use('/api/upload',    require('./routes/upload'));
app.use('/api/providers', require('./routes/providers'));
app.use('/api/settings',  require('./routes/settings'));
app.use('/api/usage',     require('./routes/usage'));

// Catch unmatched API routes — return JSON, not HTML
app.use('/api', (req, res) => res.status(404).json({ error: `No route: ${req.method} ${req.path}` }));

app.use(errorHandler);

const PORT = config.port;
app.listen(PORT, () => {
  const logger = require('./utils/logger');
  logger.success(`Veo Generator backend corriendo en http://localhost:${PORT}`);
  jobQueue.start();
});

module.exports = app;
