require('dotenv').config({ path: '../.env.local' });
const cron = require('node-cron');
const { runPipeline } = require('./src/scheduler/worker');

console.log('[Scheduler] Initializing Opportunity Hunter Cron Scheduler...');

// Run every 6 hours
// "0 */6 * * *" = Minute 0, every 6th hour
cron.schedule('0 */6 * * *', async () => {
  console.log(`[Scheduler] Triggering scheduled pipeline run at ${new Date().toISOString()}`);