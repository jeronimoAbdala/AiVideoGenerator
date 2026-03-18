const presentationRepo = require('../../../infrastructure/db/PresentationRepository');

class GetPresentationUseCase {
  async execute({ id }) {
    return presentationRepo.findById(id);
  }
}

module.exports = new GetPresentationUseCase();
