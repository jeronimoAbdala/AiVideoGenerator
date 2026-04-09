/**
 * Shared ioredis connection for BullMQ.
 * Uses REDIS_URL env var (default: redis://localhost:6379).
 */
const { URL }   = require('url');
const IORedis   = require('ioredis');

const redisUrl  = process.env.REDIS_URL || 'redis://localhost:6379';
const parsed    = new URL(redisUrl);

const connection = new IORedis({
  host:                 parsed.hostname,
  port:                 parseInt(parsed.port, 10) || 6379,
  password:             parsed.password || undefined,
  username:             parsed.username || undefined,
  db:                   parsed.pathname ? parseInt(parsed.pathname.slice(1), 10) || 0 : 0,
  maxRetriesPerRequest: null,    // required by BullMQ
  enableReadyCheck:     false,
  enableOfflineQueue:   false,   // fail-fast when Redis is down (triggers fallback immediately)
  connectTimeout:       3000,    // give up connecting after 3s
  lazyConnect:          true,    // don't connect until first command
});

connection.on('error', err => {
  console.error('[redis] connection error:', err.message);
});

module.exports = connection;
