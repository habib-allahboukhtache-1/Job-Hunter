const stringSimilarity = require('string-similarity');

const SIMILARITY_THRESHOLD = 0.65;

/**
 * Normalizes a string for better fuzzy matching by converting to lowercase
 * and removing special characters.
 */
function normalizeForComparison(str) {
  if (!str) return '';
  return str.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
}

/**
 * Determines if two jobs are duplicates based on title and company.
 */
function isDuplicate(jobA, jobB) {
  const titleA = jobA.title || '';
  const companyA = jobA.company || '';
  const titleB = jobB.title || '';
  const companyB = jobB.company || '';

  const strA = normalizeForComparison(`${titleA} ${companyA}`);
  const strB = normalizeForComparison(`${titleB} ${companyB}`);
  
  if (!strA || !strB) return false;

  const similarity = stringSimilarity.compareTwoStrings(strA, strB);
  return similarity >= SIMILARITY_THRESHOLD;
}

/**
 * Merges jobB into jobA.
 * - Combines URLs as a comma-separated list
 * - Merges technologies
 * - Keeps earliest date_posted
 * - Combines sources
 */
function mergeJobs(jobA, jobB) {
  // Combine URLs, making sure we don't have duplicates
  const urlsA = jobA.url ? jobA.url.split(',').map(u => u.trim()) : [];
  const urlsB = jobB.url ? jobB.url.split(',').map(u => u.trim()) : [];
  const mergedUrls = [...new Set([...urlsA, ...urlsB])].filter(Boolean);
  
  // Combine technologies
  const techA = jobA.technologies || [];
  const techB = jobB.technologies || [];
  const mergedTech = [...new Set([...techA, ...techB])];
  
  // Combine sources
  const srcA = jobA.source ? jobA.source.split(',').map(s => s.trim()) : [];
  const srcB = jobB.source ? jobB.source.split(',').map(s => s.trim()) : [];
  const mergedSource = [...new Set([...srcA, ...srcB])].filter(Boolean);

  // Take the earliest date
  let date_posted = jobA.date_posted;
  if (jobB.date_posted) {
    if (!date_posted || new Date(jobB.date_posted) < new Date(date_posted)) {
      date_posted = jobB.date_posted;
    }
  }

  // Choose the longest description as it probably has more detail
  const descA = jobA.description || '';
  const descB = jobB.description || '';
  const description = descA.length >= descB.length ? descA : descB;

  return {
    ...jobA,
    url: mergedUrls.join(','),
    technologies: mergedTech,
    source: mergedSource.join(','),
    date_posted,
    description
  };
}

/**
 * Deduplicates an array of jobs in-memory.
 */
function deduplicateJobs(jobs) {
  const uniqueJobs = [];

  for (const job of jobs) {
    let duplicateIndex = -1;
    for (let i = 0; i < uniqueJobs.length; i++) {
      if (isDuplicate(job, uniqueJobs[i])) {
        duplicateIndex = i;
        break;
      }
    }

    if (duplicateIndex !== -1) {
      uniqueJobs[duplicateIndex] = mergeJobs(uniqueJobs[duplicateIndex], job);
    } else {
      uniqueJobs.push(job);
    }
  }

  return uniqueJobs;
}

module.exports = {
  isDuplicate,
  mergeJobs,
  deduplicateJobs,
  normalizeForComparison
};
