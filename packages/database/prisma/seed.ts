import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const season = await prisma.season.upsert({
    where: { id: 'default-season-1' },
    update: {},
    create: {
      id: 'default-season-1',
      name: 'Season 1',
      isActive: true,
      startDate: new Date(),
    },
  });
  console.log('Seeded season:', season);
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
