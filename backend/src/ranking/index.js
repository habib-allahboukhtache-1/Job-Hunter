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