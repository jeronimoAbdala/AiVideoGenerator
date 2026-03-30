const registerUseCase = require('../auth/RegisterUseCase');

class CreateUserUseCase {
  async execute({ email, password, name, role = 'USER', createdByUserId }) {
    return registerUseCase.execute({ email, password, name, role, createdByUserId });
  }
}

module.exports = new CreateUserUseCase();
