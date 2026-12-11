const { runCollectors } = require('./src/collectors/index');
const { runNormalizer } = require('./src/normalizer/index');
const { runDedup } = require('./src/dedup/index');
require('dotenv').config({ path: '../.env.local' });

async function main() {
  console.log('--- 1. RUNNING COLLECTORS ---');
  await runCollectors();
  
  console.log('\n--- 2. RUNNING NORMALIZER ---');
  await runNormalizer();

  console.log('\n--- 3. RUNNING DEDUPLICATION ---');
  await runDedup();

  console.log('\n--- PIPELINE VERIFICATION COMPLETE ---');
}

main().catch(console.error).finally(() => process.exit(0));
