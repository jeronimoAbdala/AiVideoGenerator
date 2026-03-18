const prisma = require('./prismaClient');
const { NotFoundError } = require('../../core/errors');

class GenerationRepository {
  async create({ presentationId, generationNumber, enhancedPrompt, durationSeconds = 5, generationType = 'TEXT', sourceImagePath = null }) {
    return prisma.generation.create({
      data: { presentationId, generationNumber, enhancedPrompt, durationSeconds, generationType, sourceImagePath }
    });
  }

  async findById(id) {
    const g = await prisma.generation.findUnique({
      where: { id },
      include: { observations: { orderBy: { timestampMs: 'asc' } } }
    });
    if (!g) throw new NotFoundError('Generation');
    return g;
  }

  async findPending() {
    return prisma.generation.findMany({
      where: { status: { in: ['PENDING', 'PROCESSING'] } }
    });
  }

  async nextGenerationNumber(presentationId) {
    const last = await prisma.generation.findFirst({
      where:   { presentationId },
      orderBy: { generationNumber: 'desc' },
      select:  { generationNumber: true }
    });
    return (last?.generationNumber ?? 0) + 1;
  }

  async update(id, data) {
    return prisma.generation.update({ where: { id }, data });
  }

  async setProcessing(id, videoJobId) {
    return this.update(id, { status: 'PROCESSING', videoJobId });
  }

  async setCompleted(id, { videoUrl, audioUrl }) {
    return this.update(id, { status: 'COMPLETED', videoUrl, audioUrl });
  }

  async setFailed(id, errorMessage) {
    return this.update(id, { status: 'FAILED', errorMessage });
  }
}

module.exports = new GenerationRepository();
