const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
async function check() {
  const users = await p.userProfile.findMany();
  for (const u of users) {
    const jobs = await p.userJobStatus.count({ where: { user_id: u.id, status: 'new' }});
    console.log(`User ${u.id}: ${jobs} new jobs`);
  }
  process.exit(0);
}
check();
