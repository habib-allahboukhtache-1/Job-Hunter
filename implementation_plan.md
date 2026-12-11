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

### 2. Collector Updates (`backend/src/collectors/`)

#### [MODIFY] `backend/src/collectors/ApiCollector.js`
- Add logic to handle the RemoteOK edge case where `payload[0]` is a metadata object (`if (payload[0].legal) payload.shift();`).
- Ensure nested paths for the data array are handled dynamically (e.g., Arbeitnow puts jobs in `res.data.data`, others in `res.data.jobs`).

#### [NEW] `backend/src/collectors/HackerNewsCollector.js`
- Implement a custom `fetch()` method.
- **Step 1:** Query the Algolia API to find the most recent "Who is Hiring" thread ID:
  `https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&query=Who%20is%20Hiring`
- **Step 2:** Query the Algolia API for comments inside that specific story:
  `https://hn.algolia.com/api/v1/search?tags=comment,story_{STORY_ID}&hitsPerPage=100`
- **Step 3:** Normalize each comment into a `RawJob` shape, mapping the comment text to the `description` and extracting the company/title using a basic regex heuristic since HN comments are unstructured text.

#### [MODIFY] `backend/src/collectors/index.js`
- Register `HackerNewsCollector` in the `collectorRegistry` under the `hackernews` type.

## Verification Plan

### Automated Tests
1. Seed all 9 sources into the Postgres database.
2. Trigger the pipeline via the `POST /api/worker/run` endpoint (or a manual node script).
3. Confirm the console logs show `RawJob` counts successfully retrieved from all 9 sources without crashing.
4. Verify the normalizer correctly maps the mismatched JSON keys into the unified `Job` schema.
5. Verify the deduplication engine merges overlapping postings (e.g., if Jobicy and Arbeitnow post the exact same job).
6. Ensure the jobs show up on the frontend Dashboard with extracted technologies.
