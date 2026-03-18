const presentationRepo = require('../../../infrastructure/db/PresentationRepository');
const generationRepo   = require('../../../infrastructure/db/GenerationRepository');
const { ValidationError } = require('../../../core/errors');

class CreatePresentationUseCase {
  async execute({ title, basePrompt, sourceImagePath = null }) {
    // For image-to-video, prompt can be empty (optional)
    if (!basePrompt?.trim() && !sourceImagePath) throw new ValidationError('Base prompt is required');

    // Auto-generate title if not provided
    const autoTitle = title?.trim()
      || (basePrompt?.trim() ? basePrompt.trim().slice(0, 60) : null)
      || (sourceImagePath ? require('path').basename(sourceImagePath).replace(/[-_]/g, ' ').replace(/\.\w+$/, '') : null)
      || 'Untitled';

    const presentation = await presentationRepo.create({
      title:      autoTitle,
      basePrompt: (basePrompt || '').trim()
    });

    const generationType = sourceImagePath ? 'IMAGE' : 'TEXT';
    const generation = await generationRepo.create({
      presentationId:  presentation.id,
      generationNumber: 1,
      generationType,
      sourceImagePath
    });

    return { presentation, generation };
  }
}

module.exports = new CreatePresentationUseCase();
