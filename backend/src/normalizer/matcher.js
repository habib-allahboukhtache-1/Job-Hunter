const TECH_KEYWORDS = require('./keywords');

/**
 * Extracts matching technologies from a given text.
 * Uses word boundaries to ensure accurate matching (e.g. "React" doesn't match "Reaction").
 * Handles edge cases like "Node.js" and "C++".
 * 
 * @param {string} text - The combined text (usually title + description)
 * @returns {string[]} - Array of matched technologies
 */
function extractTechnologies(text) {
  if (!text) return [];
  
  const foundTechs = new Set();
  const lowerText = text.toLowerCase();