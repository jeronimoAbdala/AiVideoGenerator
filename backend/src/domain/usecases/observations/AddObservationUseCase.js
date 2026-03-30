const observationRepo = require('../../../infrastructure/db/ObservationRepository');
const generationRepo  = require('../../../infrastructure/db/GenerationRepository');
const auditLogRepo    = require('../../../infrastructure/db/AuditLogRepository');
const { ValidationError } = require('../../../core/errors');

class AddObservationUseCase {
  async execute({ generationId, timestampMs, text, userId = null }) {
    if (!text?.trim())           throw new ValidationError('Observation text is required');
    if (timestampMs === undefined) throw new ValidationError('timestampMs is required');

    await generationRepo.findById(generationId);

    const observation = await observationRepo.create({
      generationId,
      timestampMs: parseInt(timestampMs, 10),
      text:        text.trim()
    });

    if (userId) {
      auditLogRepo.create({
        userId,
        action:   'ADD_OBSERVATION',
        entity:   'Generation',
        entityId: generationId,
        metadata: { observationId: observation.id }
      }).catch(() => {});
    }

    return observation;
  }
}

module.exports = new AddObservationUseCase();
