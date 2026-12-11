/**
 * Central configuration for the ranking engine's scoring weights.
 */
module.exports = {
  // Score added per technology matched between the user's list and the job's list
  MATCHED_TECHNOLOGY_WEIGHT: 20,
  
  // Score added per keyword matched in the job's title or description
  MATCHED_KEYWORD_WEIGHT: 20,
  
  // Score added if the user wants an internship and the job is an internship
  INTERNSHIP_MATCH_WEIGHT: 20,
  
  // Score added if the user wants remote work and the job is remote
  REMOTE_MATCH_WEIGHT: 10
};
