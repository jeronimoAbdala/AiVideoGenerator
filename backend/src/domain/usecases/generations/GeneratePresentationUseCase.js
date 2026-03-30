const generationRepo  = require('../../../infrastructure/db/GenerationRepository');
const veoAdapter      = require('../../../infrastructure/ai/GoogleVeoAdapter');
const usageTracker    = require('../../../../services/usageTracker');
const auditLogRepo    = require('../../../infrastructure/db/AuditLogRepository');

class GeneratePresentationUseCase {
  async execute({ generationId, prompt, model = 'veo-2.0-generate-001', durationSeconds = 5, imagePath = null, userId = null }) {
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
