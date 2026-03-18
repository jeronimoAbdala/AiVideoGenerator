const generationRepo     = require('../../../infrastructure/db/GenerationRepository');
const presentationRepo   = require('../../../infrastructure/db/PresentationRepository');
const GenerateUseCase    = require('./GeneratePresentationUseCase');

/**
 * Builds an enhanced prompt from the base prompt + timestamped observations,
 * then submits a new Veo generation.
 */
class RegenerateWithObservationsUseCase {
  async execute({ generationId, model = 'veo-2.0-generate-001' }) {
    const generation   = await generationRepo.findById(generationId);
    const presentation = await presentationRepo.findById(generation.presentationId);

    if (!generation.observations?.length) {
      // No observations — regenerate with original prompt
    }

    const enhancedPrompt = this._buildEnhancedPrompt(presentation.basePrompt, generation.observations);

    // Create next generation row
    const nextNumber  = await generationRepo.nextGenerationNumber(generation.presentationId);
    const newGen      = await generationRepo.create({
      presentationId:  generation.presentationId,
      generationNumber: nextNumber,
      enhancedPrompt,
      durationSeconds: generation.durationSeconds
    });

    // Kick off Veo
    await GenerateUseCase.execute({
      generationId:   newGen.id,
      prompt:         enhancedPrompt,
      model,
      durationSeconds: generation.durationSeconds
    });

    return newGen;
  }

  _buildEnhancedPrompt(basePrompt, observations = []) {
    if (!observations.length) return basePrompt;

    const lines = observations
      .sort((a, b) => a.timestampMs - b.timestampMs)
      .map(o => `- [${this._formatTime(o.timestampMs)}] ${o.text}`)
      .join('\n');

    return `${basePrompt}

Reviewer observations to improve this version:
${lines}

Apply all indicated changes while maintaining visual and narrative coherence.`;
  }

  _formatTime(ms) {
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60).toString().padStart(1, '0');
    const s = (totalSec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }
}

module.exports = new RegenerateWithObservationsUseCase();
