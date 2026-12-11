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