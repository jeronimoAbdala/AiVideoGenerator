const presentationRepo = require('../../../infrastructure/db/PresentationRepository');

class DeletePresentationUseCase {
  async execute({ id }) {
    await presentationRepo.softDelete(id);
    return { ok: true };
  }
}

module.exports = new DeletePresentationUseCase();
