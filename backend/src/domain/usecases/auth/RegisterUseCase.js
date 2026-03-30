const bcrypt   = require('bcryptjs');
const userRepo = require('../../../infrastructure/db/UserRepository');
const auditLogRepo = require('../../../infrastructure/db/AuditLogRepository');
const { ValidationError } = require('../../../core/errors');

class RegisterUseCase {
  async execute({ email, password, name, role = 'USER', createdByUserId }) {
    if (!email?.trim())    throw new ValidationError('Email is required');
    if (!password?.trim()) throw new ValidationError('Password is required');
    if (password.length < 8) throw new ValidationError('Password must be at least 8 characters');

    const hash = await bcrypt.hash(password, 12);
    const user = await userRepo.create({ email: email.toLowerCase().trim(), password: hash, name: name?.trim(), role });

    if (createdByUserId) {
      auditLogRepo.create({
        userId:   createdByUserId,
        action:   'CREATE_USER',
        entity:   'User',
        entityId: user.id,
        metadata: { email: user.email, role: user.role }
      }).catch(() => {});
    }

    return { id: user.id, email: user.email, name: user.name, role: user.role };
  }
}

module.exports = new RegisterUseCase();
