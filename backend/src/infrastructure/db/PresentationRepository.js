const prisma = require('./prismaClient');
const { NotFoundError } = require('../../core/errors');

class PresentationRepository {
  async create({ title, basePrompt, userId = null }) {
    return prisma.presentation.create({
      data: { title, basePrompt, userId }
    });
  }

  async findAll({ page = 1, limit = 20, userId = null } = {}) {
    const skip  = (page - 1) * limit;
    const where = { deletedAt: null, ...(userId ? { userId } : {}) };
    const [items, total] = await Promise.all([
      prisma.presentation.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          generations: {
            orderBy: { generationNumber: 'desc' },
            take: 1,
            select: { id: true, status: true, generationNumber: true, videoUrl: true }
          }
        }
      }),
      prisma.presentation.count({ where })
    ]);
    return { items, total, page, limit };
  }

  async findById(id) {
    const p = await prisma.presentation.findFirst({
      where: { id, deletedAt: null },
      include: {
        generations: {
          orderBy: { generationNumber: 'asc' },
          include: {
            observations: { orderBy: { timestampMs: 'asc' } }
          }
        }
      }
    });
    if (!p) throw new NotFoundError('Presentation');
    return p;
  }

  async softDelete(id) {
    const p = await prisma.presentation.findFirst({ where: { id, deletedAt: null } });
    if (!p) throw new NotFoundError('Presentation');
    return prisma.presentation.update({
      where: { id },
      data: { deletedAt: new Date() }
    });
  }
}

module.exports = new PresentationRepository();
