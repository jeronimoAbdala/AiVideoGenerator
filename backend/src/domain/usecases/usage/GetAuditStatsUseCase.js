const auditLogRepo = require('../../../infrastructure/db/AuditLogRepository');
const prisma       = require('../../../infrastructure/db/prismaClient');

class GetAuditStatsUseCase {
  async execute({ userId = null, role = 'USER' } = {}) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [recentActivity, dailyActivity, generationStats] = await Promise.all([
      auditLogRepo.findRecent({ limit: 20 }),
      auditLogRepo.countByDay({ days: 7 }),
      this._getGenerationStats(userId, role)
    ]);

    const todayActions = await prisma.auditLog.count({
      where: {
        createdAt: { gte: today },
        ...(role !== 'ADMIN' && userId ? { userId } : {})
      }
    });

    return {
      generationStats,
      today: { actions: todayActions },
      daily: dailyActivity,
      recentActivity: recentActivity.map(log => ({
        id:        log.id,
        action:    log.action,
        entity:    log.entity,
        entityId:  log.entityId,
        metadata:  log.metadata,
        createdAt: log.createdAt,
        user:      log.user
      }))
    };
  }

  async _getGenerationStats(userId, role) {
    const where = role !== 'ADMIN' && userId
      ? { presentation: { userId, deletedAt: null } }
      : {};

    const [total, completed, failed, processing] = await Promise.all([
      prisma.generation.count({ where }),
      prisma.generation.count({ where: { ...where, status: 'COMPLETED' } }),
      prisma.generation.count({ where: { ...where, status: 'FAILED' } }),
      prisma.generation.count({ where: { ...where, status: { in: ['PENDING', 'PROCESSING'] } } })
    ]);

    const totalDurationResult = await prisma.generation.aggregate({
      where: { ...where, status: 'COMPLETED' },
      _sum: { durationSeconds: true }
    });

    return {
      total,
      completed,
      failed,
      processing,
      totalDurationSeconds: totalDurationResult._sum.durationSeconds || 0
    };
  }
}

module.exports = new GetAuditStatsUseCase();
