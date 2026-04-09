/**
 * BullMQ worker — processes video-generation jobs.
 *
 * Each job payload:
 *   { generationId, prompt, model, durationSeconds, imagePath, userId }
 *
 * Concurrency is controlled by the `concurrency` option (default 2), which
 * limits how many Veo API calls run in parallel regardless of how many users
 * are submitting generations simultaneously.
 *
 * On failure the job is retried up to 3 times with exponential backoff
 * (configured on the queue in generationQueue.js).  After all retries are
 * exhausted the generation is marked FAILED in the database.
 */
const { Worker } = require('bullmq');
const connection    = require('./redisConnection');
const generationRepo = require('../db/GenerationRepository');
const veoAdapter    = require('../ai/GoogleVeoAdapter');
const usageTracker  = require('../../../services/usageTracker');
const auditLogRepo  = require('../db/AuditLogRepository');

const CONCURRENCY = parseInt(process.env.GENERATION_CONCURRENCY, 10) || 2;

function createWorker() {
  const worker = new Worker(
    'video-generation',
    async (job) => {
      const { generationId, prompt, model, durationSeconds, imagePath, userId } = job.data;

      await generationRepo.update(generationId, { status: 'PROCESSING' });

      const operationName = imagePath
        ? await veoAdapter.submitImageToVideo({ imagePath, prompt, model, durationSeconds })
        : await veoAdapter.submitTextToVideo({ prompt, model, durationSeconds });

      await generationRepo.setProcessing(generationId, operationName);

      usageTracker.track({ model, type: 'video', durationSeconds, prompt });

      if (userId) {
        auditLogRepo.create({
          userId,
          action:   'GENERATE_VIDEO',
          entity:   'Generation',
          entityId: generationId,
          metadata: { model, durationSeconds, type: imagePath ? 'IMAGE' : 'TEXT', via: 'queue' }
        }).catch(() => {});
      }

      return { generationId, operationName };
    },
    {
      connection,
      concurrency: CONCURRENCY,
    }
  );

  worker.on('completed', job => {
    console.log(`[queue] Job ${job.id} (gen ${job.data.generationId}) submitted to Veo ✓`);
  });

  worker.on('failed', async (job, err) => {
    console.error(`[queue] Job ${job?.id} failed (attempt ${job?.attemptsMade}/${job?.opts?.attempts}): ${err.message}`);
    // Only mark as FAILED once all retries are exhausted
    if (job && job.attemptsMade >= (job.opts?.attempts || 1)) {
      await generationRepo.setFailed(job.data.generationId, err.message).catch(() => {});
    }
  });

  worker.on('error', err => {
    console.error('[queue] Worker error:', err.message);
  });

  console.log(`[queue] Worker started (concurrency: ${CONCURRENCY})`);
  return worker;
}

module.exports = { createWorker };
