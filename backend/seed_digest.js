const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seed() {
  try {
    // 1. Clear existing
    await prisma.digestRun.deleteMany();
    await prisma.userJobStatus.deleteMany();
    await prisma.job.deleteMany();
    await prisma.userProfile.deleteMany();

    // 2. Create User (simulate the logged-in user from Supabase, but we don't know the ID)
    // Actually, to test locally, we need the exact Supabase user ID that the user logs in with.
    // Let's just fetch the first user from Supabase auth if we can't seed it.
    // Wait, the frontend is already logged in? 
    // The user's page says http://localhost:5173/login [ACTIVE] so they might not be logged in.
    
    // Find an existing user from Supabase auth.users
    const authUsers = await prisma.$queryRaw`SELECT id, email FROM auth.users LIMIT 1`;
    
    if (!authUsers || authUsers.length === 0) {
      console.log('No users found in auth.users! Please sign up at least once.');
      process.exit(1);
    }
    
    const authUser = authUsers[0];
    
    // Create or find UserProfile for this user
    let user = await prisma.userProfile.findUnique({ where: { id: authUser.id } });
    if (!user) {
      user = await prisma.userProfile.create({
        data: {
          id: authUser.id,
          email: authUser.email,
          role: 'user',
          notifications_enabled: true
        }
      });
    }

    // 3. Create jobs
    const job1 = await prisma.job.create({
      data: {
        title: 'Senior Product Designer',
        company: 'Linear Dynamics',
        location: 'Remote (USA/Global)',
        description: 'Mock desc',
        url: 'http://example.com/1',
        source: 'mock',
        raw_hash: 'hash1',
        technologies: ['Figma', 'React']
      }
    });

    const job2 = await prisma.job.create({
      data: {
        title: 'Data Scientist',
        company: 'Vortex Labs',
        location: 'San Francisco, CA',
        description: 'Mock desc',
        url: 'http://example.com/2',
        source: 'mock',
        raw_hash: 'hash2',
        technologies: ['Python', 'SQL']
      }
    });

    // 4. Create UserJobStatuses
    await prisma.userJobStatus.createMany({
      data: [
        { user_id: user.id, job_id: job1.id, status: 'new', stage: 'found', match_score: 94, notified: true },
        { user_id: user.id, job_id: job2.id, status: 'new', stage: 'found', match_score: 88, notified: true }
      ]
    });

    // 5. Create DigestRun
    await prisma.digestRun.create({
      data: {
        user_id: user.id,
        job_ids: [job1.id, job2.id],
        sent_at: new Date()
      }
    });

    console.log('Successfully seeded digest for user:', user.email);
  } catch (error) {
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

seed();
