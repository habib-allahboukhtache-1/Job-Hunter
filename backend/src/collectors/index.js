const { PrismaClient } = require('@prisma/client');
const RssCollector = require('./RssCollector');
const ApiCollector = require('./ApiCollector');
const HackerNewsCollector = require('./HackerNewsCollector');

const prisma = new PrismaClient();

/**
 * Runs all active collectors and saves their raw output to the database.
 */
async function runCollectors() {
  console.log('[CollectorRunner] Starting collection process...');
  
  // 1. Fetch all active sources
  const sources = await prisma.source.findMany({
    where: { active: true }
  });

  console.log(`[CollectorRunner] Found ${sources.length} active sources.`);

  // 2. Iterate and run each collector
  for (const source of sources) {
    let collector;
    
    if (source.type === 'rss') {
      collector = new RssCollector(source);
    } else if (source.type === 'api') {
      collector = new ApiCollector(source);
    } else if (source.type === 'hackernews') {
      collector = new HackerNewsCollector(source);
    } else {
      console.warn(`[CollectorRunner] Unknown source type: ${source.type} for source ${source.id}`);
      continue;
    }

    const maxRetries = 3;
    let attempt = 0;
    let success = false;

    while (attempt < maxRetries && !success) {
      try {
        console.log(`[CollectorRunner] Fetching from source: ${source.name} (${source.type}) - Attempt ${attempt + 1}/${maxRetries}`);
        const rawJobs = await collector.fetch();
        
        console.log(`[CollectorRunner] Received ${rawJobs.length} items from ${source.name}. Saving to database...`);
        
        // 3. Store raw results in raw_jobs table
        if (rawJobs.length > 0) {
          const recordsToInsert = rawJobs.map(job => ({
            source_id: source.id,
            payload: job.payload,
          }));

          const result = await prisma.rawJob.createMany({
            data: recordsToInsert,
            skipDuplicates: true
          });

          console.log(`[CollectorRunner] Successfully inserted ${result.count} raw jobs for ${source.name}.`);
        }
        
        success = true; // Break out of retry loop
      } catch (error) {
        attempt++;
        console.error(`[CollectorRunner] Error processing source ${source.name} (${source.id}) on attempt ${attempt}: ${error.message}`);
        
        if (attempt < maxRetries) {
          const backoffDelay = Math.pow(3, attempt) * 1000; // 3s, 9s, 27s
          console.log(`[CollectorRunner] Retrying ${source.name} in ${backoffDelay / 1000}s...`);
          await new Promise(resolve => setTimeout(resolve, backoffDelay));
        } else {
          console.error(`[CollectorRunner] FAILED to process source ${source.name} (${source.id}) after ${maxRetries} attempts.`);
        }
      }
    }
  }

  console.log('[CollectorRunner] Collection process finished.');
}

module.exports = { runCollectors };

// Allow running standalone for testing
if (require.main === module) {
  runCollectors()
    .catch(e => console.error(e))
    .finally(async () => {
      await prisma.$disconnect();
    });
}
