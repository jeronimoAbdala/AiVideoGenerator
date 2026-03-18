const jwt = require('jsonwebtoken');
const config = require('../../../core/config');
const { UnauthorizedError } = require('../../../core/errors');

class LoginUseCase {
  /**
   * Single-admin login. Credentials come from env vars.
   * No DB user table required.
   */
  async execute({ email, password }) {
    if (
      email.toLowerCase() !== config.adminEmail.toLowerCase() ||
      password !== config.adminPassword
    ) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const payload = { sub: 'admin', email: config.adminEmail, role: 'admin' };
    const token = jwt.sign(payload, config.jwtSecret, { expiresIn: '30d' });

    return {
      token,
      user: { id: 'admin', email: config.adminEmail, role: 'admin' }
    };
  }
}

module.exports = new LoginUseCase();
