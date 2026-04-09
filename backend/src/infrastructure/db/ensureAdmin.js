const bcrypt = require('bcryptjs');
const prisma  = require('./prismaClient');
const config  = require('../../core/config');

/**
 * Creates the default admin user on first boot if no admin exists.
 * Safe to call every time — exits immediately if an admin is already present.
 */
async function ensureAdmin() {
  const existing = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  if (existing) return;

  const hash = await bcrypt.hash(config.adminPassword, 12);
  await prisma.user.create({
    data: {
      email:    config.adminEmail,
      password: hash,
      name:     'Admin',
      role:     'ADMIN'
    }
  });

  console.log(`✓ Admin user created → ${config.adminEmail}`);
}

module.exports = ensureAdmin;
