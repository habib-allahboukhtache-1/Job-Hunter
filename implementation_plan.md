# Add 9 New Job Sources

This plan outlines adding 9 new job sources to the Opportunity Hunter pipeline, covering JSON APIs, RSS feeds, and a specialized Hacker News integration.

## Proposed Changes

### 1. Database Seeding (`prisma/seed.js` or manual script)
We will add the following 9 sources to the `Source` table with their exact mapping configurations.

#### JSON APIs
1. **Remotive** (`https://remotive.com/api/remote-jobs`)
   - Mapping: `title: 'title', company: 'company_name', description: 'description', url: 'url', date_posted: 'publication_date'`
2. **Arbeitnow** (`https://www.arbeitnow.com/api/job-board-api`)
   - Mapping: `title: 'title', company: 'company_name', description: 'description', url: 'url', date_posted: 'created_at'`
3. **Jobicy** (`https://jobicy.com/api/v2/remote-jobs`)
   - Mapping: `title: 'jobTitle', company: 'companyName', description: 'jobDescription', url: 'url', date_posted: 'pubDate'`
4. **Himalayas** (`https://himalayas.app/jobs/api`)
   - Mapping: `title: 'title', company: 'companyName', description: 'description', url: 'applicationLink', date_posted: 'pubDate'`
5. **RemoteOK** (`https://remoteok.com/api`)
   - Mapping: `title: 'position', company: 'company', description: 'description', url: 'url', date_posted: 'date'` *(Note: RemoteOK returns a metadata object as the first array element, which needs special handling).*
6. **Working Nomads** (`https://www.workingnomads.co/api/exposed_jobs/`)
   - Mapping: `title: 'title', company: 'company_name', description: 'description', url: 'url', date_posted: 'pub_date'` *(Replacing their deprecated RSS feed).*

#### RSS Feeds
7. **WeWorkRemotely** (`https://weworkremotely.com/categories/remote-programming-jobs.rss`)
8. **JustRemote** (`https://justremote.co/remote-jobs.rss`)
   - Both use the generic RSS collector which handles standard `rss-parser` keys.
