const prisma = require('./prismaClient');
const { NotFoundError } = require('../../core/errors');

class ObservationRepository {
  async create({ generationId, timestampMs, text }) {
    return prisma.observation.create({
      data: { generationId, timestampMs, text }
    });
  }

  async findByGeneration(generationId) {
    return prisma.observation.findMany({
      where:   { generationId },
      orderBy: { timestampMs: 'asc' }
    });
  }

  async findById(id) {
    const o = await prisma.observation.findUnique({ where: { id } });
    if (!o) throw new NotFoundError('Observation');
    return o;
  }

  async delete(id) {
    const o = await prisma.observation.findUnique({ where: { id } });
    if (!o) throw new NotFoundError('Observation');
    await prisma.observation.delete({ where: { id } });
    return { ok: true };
  }
}

module.exports = new ObservationRepository();
