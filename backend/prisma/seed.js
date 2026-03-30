require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email    = process.env.ADMIN_EMAIL    || 'admin@veo.local';
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const hash     = await bcrypt.hash(password, 12);

  const user = await prisma.user.upsert({
    where:  { email },
    update: {},
    create: { email, password: hash, name: 'Admin', role: 'ADMIN' }
  });

  console.log(`Seed: admin user ready → ${user.email} (id: ${user.id})`);
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
