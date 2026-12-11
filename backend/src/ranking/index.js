const config = require('./config');
// Re-use logic from filters to identify remote / internship status
const { isRemote, isInternship } = require('../filters/index');

/**
 * Calculates a normalized score (0-100) for a job against a user's profile.
 * 
 * @param {Object} job - The normalized Job object
 * @param {Object} userProfile - The UserProfile object
 * @returns {number} Score from 0 to 100
 */
function scoreJob(job, userProfile) {
  let score = 0;
  let maxPossibleScore = 0;

  // 1. Evaluate Technologies
  const userTechs = userProfile.technologies || [];
  if (userTechs.length > 0) {
    maxPossibleScore += userTechs.length * config.MATCHED_TECHNOLOGY_WEIGHT;
    
    const jobTechs = (job.technologies || []).map(t => t.toLowerCase());
    for (const tech of userTechs) {
      if (jobTechs.includes(tech.toLowerCase())) {
        score += config.MATCHED_TECHNOLOGY_WEIGHT;
      }
    }
  }

  // 2. Evaluate Keywords
  const userKeywords = userProfile.keywords || [];
  if (userKeywords.length > 0) {
    maxPossibleScore += userKeywords.length * config.MATCHED_KEYWORD_WEIGHT;
    
    const jobText = `${job.title || ''} ${job.description || ''}`.toLowerCase();
    for (const keyword of userKeywords) {
      if (jobText.includes(keyword.toLowerCase())) {
        score += config.MATCHED_KEYWORD_WEIGHT;
      }
    }
  }

  // 3. Evaluate Internship Match
  const wantsInternship = (userProfile.experience_level || '').toLowerCase().includes('intern');
  if (wantsInternship) {
    maxPossibleScore += config.INTERNSHIP_MATCH_WEIGHT;
    if (isInternship(job)) {
      score += config.INTERNSHIP_MATCH_WEIGHT;
    }
  }

  // 4. Evaluate Remote Match
  const wantsRemote = (userProfile.location_pref || '').toLowerCase() === 'remote';
  if (wantsRemote) {
    maxPossibleScore += config.REMOTE_MATCH_WEIGHT;
    if (isRemote(job)) {
      score += config.REMOTE_MATCH_WEIGHT;
    }
  }

  // Handle case where user profile is completely empty (no preferences)
  if (maxPossibleScore === 0) {
    // If the user has strictly no preferences, any job is theoretically a "100%" match
    // or arguably a 0%. For discovery platforms, 100% is usually a better default to not hide things.
    return 100;
  }

  // Normalize to 0-100%
  const normalizedScore = Math.round((score / maxPossibleScore) * 100);
  
  // Cap at 100% just in case
  return Math.min(normalizedScore, 100);
}

module.exports = { scoreJob };
