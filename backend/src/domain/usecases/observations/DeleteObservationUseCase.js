const observationRepo = require('../../../infrastructure/db/ObservationRepository');

class DeleteObservationUseCase {
  async execute({ id }) {
    return observationRepo.delete(id);
  }
}

module.exports = new DeleteObservationUseCase();
