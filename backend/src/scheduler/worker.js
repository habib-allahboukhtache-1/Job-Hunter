const { PrismaClient } = require('@prisma/client');
const { runCollectors } = require('../collectors/index');
const { runNormalizer } = require('../normalizer/index');
const { deduplicateJobs } = require('../dedup/index');
const { filterJobs } = require('../filters/index');
const { scoreJob } = require('../ranking/index');
const { triggerNotifications } = require('../notifications/index');

const prisma = new PrismaClient();

async function runPipeline() {
  console.log('\n=========================================');
  console.log('[Pipeline] Starting scheduled pipeline run');
  console.log('=========================================\n');
  
  const pipelineStart = Date.now();

  try {
    // STAGE 1: Collect
    const collectStart = Date.now();
    await runCollectors();
    const collectDuration = ((Date.now() - collectStart) / 1000).toFixed(2);
    console.log(`[Pipeline] Stage 1 (Collect) finished in ${collectDuration}s\n`);

    // STAGE 2: Normalize
    const normStart = Date.now();
    await runNormalizer();
    const normDuration = ((Date.now() - normStart) / 1000).toFixed(2);
    console.log(`[Pipeline] Stage 2 (Normalize) finished in ${normDuration}s\n`);

    // STAGE 3: Deduplicate
    const dedupStart = Date.now();
    console.log('[Pipeline] Starting Stage 3 (Deduplicate)...');
    
    // Fetch all jobs to deduplicate
    const allJobs = await prisma.job.findMany();
    const uniqueJobs = deduplicateJobs(allJobs);
    
    // We only need to update the DB if jobs were merged (length difference)
    if (uniqueJobs.length < allJobs.length) {
      console.log(`[Pipeline] Found duplicates. Compressing ${allJobs.length} jobs into ${uniqueJobs.length} unique jobs.`);
      
      // Clear and rewrite. In production with millions of rows, you'd find the exact diffs to merge/delete.
      // For this scale, a transaction to wipe and insert is safest to ensure URLs and descriptions are merged correctly.
      await prisma.$transaction(async (tx) => {
        // Let's identify which ones to keep and which ones to delete.
        const uniqueIds = uniqueJobs.map(j => j.id);
        const toDeleteIds = allJobs.filter(j => !uniqueIds.includes(j.id)).map(j => j.id);
        
        if (toDeleteIds.length > 0) {
          await tx.userJobStatus.deleteMany({ where: { job_id: { in: toDeleteIds } } });
          await tx.job.deleteMany({ where: { id: { in: toDeleteIds } } });
        }

        // Update the kept ones with merged data in concurrent chunks to avoid timeout
        const chunkSize = 100;
        for (let i = 0; i < uniqueJobs.length; i += chunkSize) {
          const chunk = uniqueJobs.slice(i, i + chunkSize);
          await Promise.all(chunk.map(uJob => tx.job.update({
            where: { id: uJob.id },
            data: {
              url: uJob.url,
              technologies: uJob.technologies,
              source: uJob.source,
              description: uJob.description
            }
          })));
        }
      }, { timeout: 300000 });
      console.log(`[Pipeline] Removed ${allJobs.length - uniqueJobs.length} duplicate jobs.`);
    } else {
      console.log('[Pipeline] No duplicates found.');
    }
    
    const dedupDuration = ((Date.now() - dedupStart) / 1000).toFixed(2);
    console.log(`[Pipeline] Stage 3 (Deduplicate) finished in ${dedupDuration}s\n`);

    // STAGE 4 & 5: Filter, Rank, and Insert UserJobStatus
    const filterStart = Date.now();
    console.log('[Pipeline] Starting Stage 4 & 5 (Filter & Rank)...');
    
    const users = await prisma.userProfile.findMany();
    // Refresh jobs from DB to ensure we have the latest IDs
    const finalJobs = await prisma.job.findMany(); 
    let newMatchesCount = 0;

    for (const user of users) {
      // Create user rules object matching the filter engine's expectation
      const rules = {
        remote_only: (user.location_pref || '').toLowerCase() === 'remote',
        internship_only: (user.experience_level || '').toLowerCase().includes('intern'),
        required_technologies: user.technologies || [],
        max_days_since_posted: 30 // hardcoded for now, could be in UserProfile
      };

      // Filter
      const matchedJobs = filterJobs(finalJobs, rules);
      
      for (const job of matchedJobs) {
        // Rank
        const score = scoreJob(job, user);
        
        // If score is decent (e.g. > 0), insert it
        if (score >= 0) { // Can be configured to e.g. > 20
          // Use upsert to only create 'new' if it doesn't already exist for this user
          await prisma.userJobStatus.upsert({
            where: {
              user_id_job_id: {
                user_id: user.id,
                job_id: job.id
              }
            },
            update: {
              // We could update match_score if it changed
              match_score: score
            },
            create: {
              user_id: user.id,
              job_id: job.id,
              status: 'new',
              stage: 'found',
              match_score: score
            }
          });
          newMatchesCount++;
        }
      }
    }
    
    const filterDuration = ((Date.now() - filterStart) / 1000).toFixed(2);
    console.log(`[Pipeline] Stage 4 & 5 (Filter/Rank/Insert) finished in ${filterDuration}s. Created/Updated ${newMatchesCount} matches.\n`);

    // STAGE 6: Notifications
    const notifyStart = Date.now();
    await triggerNotifications();
    const notifyDuration = ((Date.now() - notifyStart) / 1000).toFixed(2);
    console.log(`[Pipeline] Stage 6 (Notifications) finished in ${notifyDuration}s\n`);

  } catch (error) {
    console.error('[Pipeline] FATAL ERROR during pipeline execution:', error);
  } finally {
    const totalDuration = ((Date.now() - pipelineStart) / 1000).toFixed(2);
    console.log(`=========================================`);
    console.log(`[Pipeline] Total Run Finished in ${totalDuration}s`);
    console.log(`=========================================\n`);
  }
}

module.exports = { runPipeline };

// Allow immediate run if passed an argument for testing via CLI
if (require.main === module && process.argv.includes('--run-now')) {
  runPipeline();
}
