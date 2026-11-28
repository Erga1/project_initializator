import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const user = await prisma.user.upsert({
    where: { email: 'seed@example.com' },
    update: { name: 'Seed User' },
    create: { email: 'seed@example.com', name: 'Seed User' },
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
