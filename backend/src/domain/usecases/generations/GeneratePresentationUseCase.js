/**
 * GeneratePresentationUseCase
 *
 * When REDIS_URL is set, enqueues jobs via BullMQ for controlled concurrency
 * and automatic retries.  Without REDIS_URL, submits directly to Veo.
 */
const generationRepo = require('../../../infrastructure/db/GenerationRepository');

class GeneratePresentationUseCase {
  _useQueue() {
    return !!process.env.REDIS_URL;
  }

  async execute({ generationId, prompt, model = 'veo-2.0-generate-001', durationSeconds = 5, imagePath = null, userId = null }) {
    if (this._useQueue()) {
      try {
        const queue = require('../../../infrastructure/queue/generationQueue');
        const job = await queue.add(
          'generate',
          { generationId, prompt, model, durationSeconds, imagePath, userId },
          { priority: imagePath ? 5 : 10 }
        );
        console.log(`[queue] Enqueued job ${job.id} for gen ${generationId}`);
        return { generationId, jobId: job.id };
      } catch (err) {
        console.warn(`[queue] Enqueue failed, falling back to direct submission: ${err.message}`);
      }
    }

    return this._submitDirect({ generationId, prompt, model, durationSeconds, imagePath, userId });
  }

  async _submitDirect({ generationId, prompt, model, durationSeconds, imagePath, userId }) {
    const veoAdapter   = require('../../../infrastructure/ai/GoogleVeoAdapter');
    const usageTracker = require('../../../../services/usageTracker');
    const auditLogRepo = require('../../../infrastructure/db/AuditLogRepository');

    await generationRepo.update(generationId, { status: 'PROCESSING' });

    try {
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
          metadata: { model, durationSeconds, type: imagePath ? 'IMAGE' : 'TEXT' }
        }).catch(() => {});
      }

      return { generationId, operationName };
    } catch (err) {
      await generationRepo.setFailed(generationId, err.message);
      throw err;
    }
  }
}

module.exports = new GeneratePresentationUseCase();
