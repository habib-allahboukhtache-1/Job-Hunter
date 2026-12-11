const { PrismaClient } = require('@prisma/client');
const { Resend } = require('resend');
const { generateDigestEmail } = require('./template');

const prisma = new PrismaClient();

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Triggers digest notifications (e.g. emails) for users with new matched jobs.
 * 
 * @param {number} topN - Max number of jobs to include in the email
 */
async function triggerNotifications(topN = 5) {
  console.log('[Notifications] Checking for users who need digests...');

  try {
    // 1. Fetch all users who have an email and notifications enabled
    const users = await prisma.userProfile.findMany({
      where: {
        notifications_enabled: true,
        email: { not: null }
      }
    });

    if (users.length === 0) {
      console.log('[Notifications] No users with valid emails and notifications enabled.');
      return;
    }

    let emailsSent = 0;

    // 2. Iterate and process each user
    for (const user of users) {
      try {
        // Find their top N 'new' and un-notified matches
        const newMatches = await prisma.userJobStatus.findMany({
          where: {
            user_id: user.id,
            status: 'new',
            notified: false
          },
          orderBy: {
            match_score: 'desc'
          },