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