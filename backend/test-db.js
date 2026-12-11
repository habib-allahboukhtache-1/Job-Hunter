const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const ujs = await prisma.userJobStatus.findMany({ include: { job: true } });
  console.log(JSON.stringify(ujs, null, 2));
}

check().catch(console.error).finally(() => prisma.$disconnect());
