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
    if (!source || !source.config || !source.config.mapping) {
      console.warn(`[Normalizer] Skipping RawJob ${raw.id} because source mapping is missing.`);
      continue;
    }

    const mapping = source.config.mapping;
    const payload = raw.payload;

    // Field Mapping
    const title = extractField(payload, mapping.title) || 'Unknown Title';
    const company = extractField(payload, mapping.company) || 'Unknown Company';
    const location = extractField(payload, mapping.location) || null;
    const description = extractField(payload, mapping.description) || '';
    const url = extractField(payload, mapping.url) || source.url;
    
    // Parse Dates safely
    let date_posted = null;
    if (mapping.date_posted) {
      const parsedDate = new Date(extractField(payload, mapping.date_posted));
      if (!isNaN(parsedDate.getTime())) {
        date_posted = parsedDate;
      }
    }

    let deadline = null;
    if (mapping.deadline) {
      const parsedDeadline = new Date(extractField(payload, mapping.deadline));
      if (!isNaN(parsedDeadline.getTime())) {
        deadline = parsedDeadline;
      }
    }

    // Keyword Extraction
    const combinedText = `${title} ${description}`;
    const technologies = extractTechnologies(combinedText);

    // Hash Generation for Deduplication
    // We hash a combination of title + company + url
    const hashPayload = `${title.toLowerCase().trim()}|${company.toLowerCase().trim()}|${url.toLowerCase().trim()}`;
    const raw_hash = crypto.createHash('sha256').update(hashPayload).digest('hex');

    jobsToInsert.push({
      title,
      company,
      location,
      description,
      url,