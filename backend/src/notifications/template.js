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
        </div>
      </div>
    </div>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Your Job Matches</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f3f4f6; padding: 20px; margin: 0;">
        <div style="max-width: 600px; margin: 0 auto;">
          
          <div style="text-align: center; margin-bottom: 24px;">
            <h1 style="color: #111827; margin: 0; font-size: 24px;">🔥 ${jobs.length} new opportunities</h1>
            <p style="color: #6b7280; margin-top: 8px;">We found these highly ranked matches based on your profile.</p>
          </div>
          
          ${jobListHtml}
          
          <div style="text-align: center; margin-top: 32px;">
            <a href="https://opportunity-hunter.app" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; display: inline-block;">View all matches</a>
            
            <p style="margin-top: 24px; font-size: 12px; color: #9ca3af;">
              You received this because you have notifications enabled in Opportunity Hunter.<br>
              To stop receiving these, <a href="https://opportunity-hunter.app/settings" style="color: #6b7280;">update your settings</a>.
            </p>
          </div>
          
        </div>
      </body>
    </html>
  `;
}

module.exports = { generateDigestEmail };
