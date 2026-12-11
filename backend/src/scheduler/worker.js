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