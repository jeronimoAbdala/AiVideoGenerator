const presentationRepo = require('../../../infrastructure/db/PresentationRepository');
const auditLogRepo     = require('../../../infrastructure/db/AuditLogRepository');

class DeletePresentationUseCase {
  async execute({ id, userId = null, role = 'USER' }) {
    const presentation = await presentationRepo.findById(id);

    // Non-admin users can only delete their own presentations
    if (role !== 'ADMIN' && userId && presentation.userId && presentation.userId !== userId) {
      const { UnauthorizedError } = require('../../../core/errors');
      throw new UnauthorizedError('Not authorized to delete this presentation');
    }

    await presentationRepo.softDelete(id);

    if (userId) {
      auditLogRepo.create({
        userId,
        action:   'DELETE_PRESENTATION',
        entity:   'Presentation',
        entityId: id,
        metadata: { title: presentation.title }
      }).catch(() => {});
    }

    return { ok: true };
  }
}

module.exports = new DeletePresentationUseCase();
