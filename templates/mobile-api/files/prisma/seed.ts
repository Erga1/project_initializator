import { PrismaClient } from '@prisma/client';
import { hashSync } from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const user = await prisma.user.upsert({
    where: { email: 'seed@example.com' },
    update: { name: 'Seed Mobile User' },
    create: {
      email: 'seed@example.com',
      name: 'Seed Mobile User',
      passwordHash: hashSync('change-me-before-use', 12),
    },
  });
  await prisma.deviceToken.upsert({
    where: { token: 'seed-device-token-0001' },
    update: { userId: user.id, platform: 'ios' },
    create: { token: 'seed-device-token-0001', platform: 'ios', userId: user.id },
  });
  console.log(`Seeded user ${user.id}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
