const userRepo = require('../../../infrastructure/db/UserRepository');

class ListUsersUseCase {
  async execute({ page = 1, limit = 20 } = {}) {
    return userRepo.findAll({ page: parseInt(page, 10), limit: parseInt(limit, 10) });
  }
}

module.exports = new ListUsersUseCase();
