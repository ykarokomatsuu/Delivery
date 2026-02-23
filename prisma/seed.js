const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.log('ADMIN_EMAIL or ADMIN_PASSWORD not set; skipping seed user creation.');
    return;
  }

  const passwordHash = await bcrypt.hash(password, Number(process.env.BCRYPT_SALT_ROUNDS || 10));

  await prisma.user.upsert({
    where: { email },
    update: {
      name: 'Admin',
      passwordHash,
      role: 'ADMIN',
    },
    create: {
      email,
      name: 'Admin',
      passwordHash,
      role: 'ADMIN',
    },
  });

  console.log(`Seed completed for admin user: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
