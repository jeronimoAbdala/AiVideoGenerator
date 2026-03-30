const userRepo     = require('../../../infrastructure/db/UserRepository');
const auditLogRepo = require('../../../infrastructure/db/AuditLogRepository');
const { ValidationError } = require('../../../core/errors');

class DeleteUserUseCase {
  async execute({ id, requestingUserId }) {
    if (id === requestingUserId) throw new ValidationError('You cannot delete your own account');
    const user = await userRepo.findById(id);
    await userRepo.delete(id);

    auditLogRepo.create({
      userId:   requestingUserId,
      action:   'DELETE_USER',
      entity:   'User',
      entityId: id,
      metadata: { email: user.email }
    }).catch(() => {});

    return { ok: true };
  }
}

module.exports = new DeleteUserUseCase();
