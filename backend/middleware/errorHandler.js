// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const logger = require('../utils/logger');
  logger.error(`[${status}] ${message}`, err.stack || '');
  res.status(status).json({ error: message });
};
