const generationRepo  = require('../../../infrastructure/db/GenerationRepository');
const veoAdapter      = require('../../../infrastructure/ai/GoogleVeoAdapter');
const usageTracker    = require('../../../../services/usageTracker');

class GeneratePresentationUseCase {
  /**
   * Submit a video generation job to Veo and mark the generation as PROCESSING.
   * The background poller (generationPoller.js) will complete it.
   */
  async execute({ generationId, prompt, model = 'veo-2.0-generate-001', durationSeconds = 5, imagePath = null }) {
    await generationRepo.update(generationId, { status: 'PROCESSING' });

    try {
      const operationName = imagePath
        ? await veoAdapter.submitImageToVideo({ imagePath, prompt, model, durationSeconds })
        : await veoAdapter.submitTextToVideo({ prompt, model, durationSeconds });
      await generationRepo.setProcessing(generationId, operationName);

      // Track usage (video request submitted)
      usageTracker.track({ model, type: 'video', durationSeconds, prompt });

      return { generationId, operationName };
    } catch (err) {
      await generationRepo.setFailed(generationId, err.message);
      throw err;
    }
  }
}

module.exports = new GeneratePresentationUseCase();
