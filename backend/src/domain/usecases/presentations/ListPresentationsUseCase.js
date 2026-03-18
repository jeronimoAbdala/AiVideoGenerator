const presentationRepo = require('../../../infrastructure/db/PresentationRepository');

class ListPresentationsUseCase {
  async execute({ page = 1, limit = 20 } = {}) {
    return presentationRepo.findAll({ page: parseInt(page, 10), limit: parseInt(limit, 10) });
  }
}

module.exports = new ListPresentationsUseCase();
