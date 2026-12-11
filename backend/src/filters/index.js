/**
 * Determines if a job's location or text indicates it's a remote position.
 */
function isRemote(job) {
  const text = `${job.location || ''} ${job.title || ''} ${job.description || ''}`.toLowerCase();
  return text.includes('remote') || text.includes('work from home') || text.includes('wfh') || text.includes('anywhere');
}

/**
 * Determines if a job is an internship.
 */
function isInternship(job) {
  const text = `${job.title || ''} ${job.description || ''}`.toLowerCase();
  return text.includes('intern') || text.includes('internship') || text.includes('co-op') || text.includes('student');
}

/**
 * Checks if the job was posted within the max allowed days.
 */
function isRecentEnough(job, maxDays) {
  if (!job.date_posted) return true; // If we don't know the date, we don't exclude it
  
  const postedDate = new Date(job.date_posted);
  if (isNaN(postedDate.getTime())) return true;

  const now = new Date();
  const diffTime = Math.abs(now - postedDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
  
  return diffDays <= maxDays;
}

/**
 * Checks if the job contains all the required technologies.
 */
function hasRequiredTechnologies(job, requiredTechs) {
  if (!requiredTechs || requiredTechs.length === 0) return true;
  if (!job.technologies || job.technologies.length === 0) return false;

  const jobTechsLower = job.technologies.map(t => t.toLowerCase());
  
  return requiredTechs.some(req => 
    jobTechsLower.includes(req.toLowerCase())
  );
}

/**
 * Filters an array of jobs based on the provided rules.
 * 
 * @param {Array} jobs - Array of normalized Job objects.
 * @param {Object} rules - The user's filter rules.
 * @param {boolean} rules.remote_only
 * @param {boolean} rules.internship_only
 * @param {string[]} rules.required_technologies
 * @param {number} rules.max_days_since_posted
 * @returns {Array} - Array of jobs that passed the filters.
 */
function filterJobs(jobs, rules = {}) {
  return jobs.filter(job => {
    if (rules.remote_only && !isRemote(job)) {
      return false;
    }

    if (rules.internship_only && !isInternship(job)) {
      return false;
    }

    if (rules.max_days_since_posted !== undefined && rules.max_days_since_posted !== null) {
      if (!isRecentEnough(job, rules.max_days_since_posted)) {
        return false;
      }
    }

    if (rules.required_technologies && rules.required_technologies.length > 0) {
      if (!hasRequiredTechnologies(job, rules.required_technologies)) {
        return false;
      }
    }

    return true;
  });
}

module.exports = {
  filterJobs,
  isRemote,
  isInternship,
  isRecentEnough,
  hasRequiredTechnologies
};
