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