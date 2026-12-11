/**
 * Generates the HTML template for the email digest.
 * 
 * @param {Array} jobs - Array of matched jobs { title, company, match_score, url }
 * @returns {string} - HTML string
 */
function generateDigestEmail(jobs) {
  if (!jobs || jobs.length === 0) return '';

  const jobListHtml = jobs.map(job => `
    <div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 12px; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);">
      <div style="display: flex; justify-content: space-between; align-items: flex-start;">
        <div>
          <h3 style="margin: 0 0 4px 0; color: #111827; font-size: 18px; font-weight: 600;">
            <a href="${job.url}" style="color: #2563eb; text-decoration: none;">${job.title}</a>
          </h3>
          <p style="margin: 0; color: #4b5563; font-size: 14px;">${job.company}</p>
        </div>
        <div style="background-color: #dcfce7; color: #166534; padding: 4px 8px; border-radius: 9999px; font-weight: 600; font-size: 12px;">
          ${job.match_score}% Match