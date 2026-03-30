const presentationRepo = require('../../../infrastructure/db/PresentationRepository');

class ListPresentationsUseCase {
  async execute({ page = 1, limit = 20, userId = null, role = 'USER' } = {}) {
    // Admins see all presentations; regular users see only their own
    const filterUserId = role === 'ADMIN' ? null : userId;
    return presentationRepo.findAll({ page: parseInt(page, 10), limit: parseInt(limit, 10), userId: filterUserId });
  }
}

module.exports = new ListPresentationsUseCase();
