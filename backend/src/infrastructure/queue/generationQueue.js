/**
 * BullMQ queue for video generation jobs.
 *
 * Jobs are enqueued by GeneratePresentationUseCase and processed by
 * generationWorker.js.  Redis connection details come from REDIS_URL
 * (default: redis://localhost:6379).
 */
const { Queue } = require('bullmq');
const connection = require('./redisConnection');

const generationQueue = new Queue('video-generation', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: { count: 100 },
    removeOnFail:     { count: 200 },
  }
});

module.exports = generationQueue;
