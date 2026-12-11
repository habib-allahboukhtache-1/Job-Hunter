const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const sources = await prisma.source.findMany();
  console.log('Sources:', sources.length);
  sources.forEach(s => console.log('-', s.name, s.active ? '(active)' : '(inactive)'));
  const jobs = await prisma.job.count();
  console.log('Jobs:', jobs);
}
main().finally(() => prisma.$disconnect());
