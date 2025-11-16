import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create a default user
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      id: 'default-user-id',
      email: 'demo@example.com',
      password: 'hashed-password-placeholder', // In production, use bcrypt
      name: 'Demo User',
    },
  });

  console.log('Created default user:', user);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
