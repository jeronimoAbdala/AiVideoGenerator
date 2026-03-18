const generationRepo = require('../../../infrastructure/db/GenerationRepository');

class GetGenerationStatusUseCase {
  async execute({ id }) {
    const g = await generationRepo.findById(id);
    return {
      id:               g.id,
      presentationId:   g.presentationId,
      status:           g.status,
      videoUrl:         g.videoUrl,
      audioUrl:         g.audioUrl,
      errorMessage:     g.errorMessage,
      generationNumber: g.generationNumber,
      observations:     g.observations
    };
  }
}

module.exports = new GetGenerationStatusUseCase();
