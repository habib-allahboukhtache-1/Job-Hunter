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
        