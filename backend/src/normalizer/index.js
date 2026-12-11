const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');
const { extractTechnologies } = require('./matcher');

const prisma = new PrismaClient();

/**
 * Helper to safely extract a mapped field from a payload, even if nested (e.g. 'company.name')
 */
function extractField(payload, path) {
  if (!path) return null;
  const parts = path.split('.');
  let current = payload;
  for (const part of parts) {
    if (current === null || current === undefined) return null;
    current = current[part];
  }
  return current;
}

/**
 * Normalizes a batch of RawJobs into the standard Job schema.
 */
async function runNormalizer() {
  console.log('[Normalizer] Starting normalization process...');

  // 1. Fetch all RawJobs with their Source config
  // In a real production system we might process in chunks, but for now we pull all.
  const rawJobs = await prisma.rawJob.findMany();
  
  if (rawJobs.length === 0) {
    console.log('[Normalizer] No RawJobs found to normalize.');
    return;
  }

  // Pre-fetch sources to get their mappings
  const sources = await prisma.source.findMany();
  const sourceMap = new Map();
  for (const source of sources) {
    sourceMap.set(source.id, source);
  }

  const jobsToInsert = [];

  // 2. Iterate through RawJobs and normalize them
  for (const raw of rawJobs) {
    const source = sourceMap.get(raw.source_id);