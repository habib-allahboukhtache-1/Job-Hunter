const { runCollectors } = require('./src/collectors/index');
const { runNormalizer } = require('./src/normalizer/index');
const { runDedup } = require('./src/dedup/index');
require('dotenv').config({ path: '../.env.local' });

async function main() {
  console.log('--- 1. RUNNING COLLECTORS ---');
  await runCollectors();
  
  console.log('\n--- 2. RUNNING NORMALIZER ---');