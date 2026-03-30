const presentationRepo = require('../../../infrastructure/db/PresentationRepository');
const generationRepo   = require('../../../infrastructure/db/GenerationRepository');
const auditLogRepo     = require('../../../infrastructure/db/AuditLogRepository');
const { ValidationError } = require('../../../core/errors');

class CreatePresentationUseCase {
  async execute({ title, basePrompt, sourceImagePath = null, userId = null }) {
    if (!basePrompt?.trim() && !sourceImagePath) throw new ValidationError('Base prompt is required');

    const autoTitle = title?.trim()
      || (basePrompt?.trim() ? basePrompt.trim().slice(0, 60) : null)
      || (sourceImagePath ? require('path').basename(sourceImagePath).replace(/[-_]/g, ' ').replace(/\.\w+$/, '') : null)
      || 'Untitled';

    const presentation = await presentationRepo.create({
      title:      autoTitle,
      basePrompt: (basePrompt || '').trim(),
      userId
    });

    const generationType = sourceImagePath ? 'IMAGE' : 'TEXT';
    const generation = await generationRepo.create({
      presentationId:   presentation.id,
      generationNumber: 1,
      generationType,
      sourceImagePath
    });

    if (userId) {
      auditLogRepo.create({
        userId,
        action:   'CREATE_PRESENTATION',
        entity:   'Presentation',
        entityId: presentation.id,
        metadata: { title: presentation.title, type: generationType }
      }).catch(() => {});
    }

    return { presentation, generation };
  }
}

module.exports = new CreatePresentationUseCase();
