const prisma = require('./prismaClient');

class PromptTemplateRepository {
  async findByUser(userId) {
    return prisma.promptTemplate.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findByIdAndUser(id, userId) {
    return prisma.promptTemplate.findFirst({ where: { id, userId } });
  }

  async create({ userId, name, prompt }) {
    return prisma.promptTemplate.create({ data: { userId, name, prompt } });
  }

  async delete(id) {
    return prisma.promptTemplate.delete({ where: { id } });
  }
}

module.exports = new PromptTemplateRepository();
