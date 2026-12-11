const { PrismaClient } = require('@prisma/client');
const { matchUserWithExistingJobs } = require('./src/scheduler/matcher');
const p = new PrismaClient();

p.userProfile.findMany().then(async users => {
  for (const u of users) {
    await matchUserWithExistingJobs(u.id);
  }
  console.log('Done matching all users');
  p.$disconnect();
});
