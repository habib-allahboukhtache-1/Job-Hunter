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
          take: topN,
          include: {
            job: true // Bring in the actual job data
          }
        });

        if (newMatches.length === 0) {
          continue;
        }

        // 3. Prepare the data for the template
        const templateJobs = newMatches.map(match => ({
          title: match.job.title,
          company: match.job.company,
          match_score: match.match_score,
          url: match.job.url.split(',')[0] // Use the first URL if merged
        }));

        const htmlBody = generateDigestEmail(templateJobs);

        // 4. Send Email via Resend
        console.log(`[Notifications] Sending digest to ${user.email} with ${templateJobs.length} jobs.`);
        
        // If Resend API Key is not set, just log it (local dev fallback)
        if (!process.env.RESEND_API_KEY) {
          console.log(`[Notifications] (Stub Mode) Email compiled successfully for ${user.email}`);
        } else {
          try {
            const fromAddress = process.env.RESEND_FROM_EMAIL || 'Opportunity Hunter <onboarding@resend.dev>';
            const { data, error } = await resend.emails.send({
              from: fromAddress,
              to: user.email,
              subject: `🔥 ${templateJobs.length} new opportunities found for you`,
              html: htmlBody
            });

            if (error) {
              console.error(`[Notifications] Resend Error for ${user.email}:`, error);
              console.error(`[Notifications] Skipping DB update for ${user.email} so jobs can be retried.`);
              continue;
            }
          } catch (error) {
            console.error(`[Notifications] Unexpected Error for ${user.email}:`, error);
            console.error(`[Notifications] Skipping DB update for ${user.email} so jobs can be retried.`);
            continue;
          }
        }
        
        emailsSent++;

        const jobIds = newMatches.map(m => m.job_id);

        // 5. Database Cleanup / History
        await prisma.$transaction(async (tx) => {
          // Create the historical DigestRun record
          await tx.digestRun.create({
            data: {
              user_id: user.id,
              job_ids: jobIds
            }
          });

          // Mark the specific job matches as notified so they aren't sent again next run
          await tx.userJobStatus.updateMany({
            where: {
              user_id: user.id,
              job_id: { in: jobIds }
            },
            data: {
              notified: true
            }
          });
        });
      } catch (err) {
        console.error(`[Notifications] Unexpected error processing user ${user.id}:`, err);
        // continue to next user
      }
    }

    console.log(`[Notifications] Digest triggering complete. Sent ${emailsSent} emails.`);

  } catch (error) {
    console.error('[Notifications] Failed to process notifications:', error);
  }
}

module.exports = { triggerNotifications };
