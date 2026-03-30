const prisma = require('./prismaClient');
const { NotFoundError, ConflictError } = require('../../core/errors');

class UserRepository {
  async create({ email, password, name, role = 'USER' }) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictError('Email already in use');
    return prisma.user.create({ data: { email, password, name, role } });
  }

  async findByEmail(email) {
    return prisma.user.findUnique({ where: { email } });
  }

  async findById(id) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('User');
    return user;
  }

  async findAll({ page = 1, limit = 20 } = {}) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: { id: true, email: true, name: true, role: true, createdAt: true }
      }),
      prisma.user.count()
    ]);
    return { items, total, page, limit };
  }

  async delete(id) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('User');
    return prisma.user.delete({ where: { id } });
  }
}

module.exports = new UserRepository();
