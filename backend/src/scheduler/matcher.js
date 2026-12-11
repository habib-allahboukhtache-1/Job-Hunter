const { PrismaClient } = require('@prisma/client');
const { filterJobs } = require('../filters/index');
const { scoreJob } = require('../ranking/index');

const prisma = new PrismaClient();

/**
 * Matches a specific user against all existing normalized jobs in the database.
 * Used for instant matching when a user signs up or updates their profile.
 */
async function matchUserWithExistingJobs(userId) {
  try {
    let user = await prisma.userProfile.findUnique({
      where: { id: userId }
    });

    if (!user) {
      console.log(`[Matcher] User ${userId} not found. Creating a blank profile so matching can proceed...`);
      user = await prisma.userProfile.create({
        data: {
          id: userId,
          role: 'user',
          technologies: [],
          keywords: []
        }
      });
    }

    console.log(`[Matcher] Running instant match for user ${userId}...`);

    // Fetch all existing unique jobs
    const finalJobs = await prisma.job.findMany(); 
    let newMatchesCount = 0;

    // Create user rules object
    const rules = {
      remote_only: (user.location_pref || '').toLowerCase() === 'remote',
      internship_only: (user.experience_level || '').toLowerCase().includes('intern'),
      required_technologies: user.technologies || [],
      max_days_since_posted: 30 
    };