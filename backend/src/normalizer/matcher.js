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

  for (const tech of TECH_KEYWORDS) {
    // Escape special regex characters like +, .
    const escapedTech = tech.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    
    // We use a regex with word boundaries. 
    // However, word boundaries (\b) can be tricky with non-word chars like + or #.
    // E.g., for C++, the trailing ++ are non-word chars.
    let regexPattern;
    if (/^[A-Za-z0-9]+$/.test(tech)) {
      // Standard alphanumeric words
      regexPattern = `\\b${escapedTech}\\b`;
    } else {
      // Contains special characters like C++, C#, Node.js
      // We look for the exact string, ensuring it's surrounded by whitespace or string boundaries
      regexPattern = `(?:^|\\s|\\W)${escapedTech}(?:\\s|\\W|$)`;
    }

    const regex = new RegExp(regexPattern, 'i');
    if (regex.test(lowerText)) {
      foundTechs.add(tech);
    }
  }

  return Array.from(foundTechs);
}

module.exports = { extractTechnologies };
