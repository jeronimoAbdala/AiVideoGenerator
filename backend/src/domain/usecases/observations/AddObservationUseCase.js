const observationRepo = require('../../../infrastructure/db/ObservationRepository');
const generationRepo  = require('../../../infrastructure/db/GenerationRepository');
const { ValidationError, NotFoundError } = require('../../../core/errors');

class AddObservationUseCase {
  async execute({ generationId, timestampMs, text }) {
    if (!text?.trim())         throw new ValidationError('Observation text is required');
    if (timestampMs === undefined) throw new ValidationError('timestampMs is required');

    // Ensure generation exists
    await generationRepo.findById(generationId);

    return observationRepo.create({
      generationId,
      timestampMs: parseInt(timestampMs, 10),
      text:        text.trim()
    });
  }
}

module.exports = new AddObservationUseCase();
