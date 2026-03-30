const prisma = require('./prismaClient');

class AuditLogRepository {
  async create({ userId, action, entity, entityId, metadata }) {
    return prisma.auditLog.create({
      data: { userId, action, entity, entityId, metadata: metadata || undefined }
    });
  }

  async findByUser({ userId, limit = 50 } = {}) {
    return prisma.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: { user: { select: { email: true, name: true } } }
    });
  }

  async findRecent({ limit = 20 } = {}) {
    return prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: { user: { select: { email: true, name: true } } }
    });
  }

  async countByDay({ days = 7 } = {}) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const logs = await prisma.auditLog.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true, action: true }
    });

    const byDay = {};
    for (const log of logs) {
      const day = log.createdAt.toISOString().slice(0, 10);
      if (!byDay[day]) byDay[day] = { date: day, actions: 0 };
      byDay[day].actions += 1;
    }
    return Object.values(byDay).sort((a, b) => a.date.localeCompare(b.date));
  }
}

module.exports = new AuditLogRepository();
