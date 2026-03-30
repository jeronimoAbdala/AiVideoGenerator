const jwt     = require('jsonwebtoken');
const bcrypt  = require('bcryptjs');
const config  = require('../../../core/config');
const { UnauthorizedError } = require('../../../core/errors');
const userRepo     = require('../../../infrastructure/db/UserRepository');
const auditLogRepo = require('../../../infrastructure/db/AuditLogRepository');

class LoginUseCase {
  async execute({ email, password }) {
    const user = await userRepo.findByEmail(email.toLowerCase());
    if (!user) throw new UnauthorizedError('Invalid email or password');

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new UnauthorizedError('Invalid email or password');

    const payload = { sub: user.id, email: user.email, role: user.role };
    const token   = jwt.sign(payload, config.jwtSecret, { expiresIn: '30d' });

    auditLogRepo.create({ userId: user.id, action: 'LOGIN' }).catch(() => {});

    return {
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    };
  }
}

module.exports = new LoginUseCase();
