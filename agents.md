# AGENTS.md — Opportunity Hunter

This file gives coding agents (Antigravity, etc.) the context and rules needed to work on this
repo correctly and consistently. Read this before generating or modifying any code.

## Project summary

Opportunity Hunter is an automated job/internship discovery platform. It continuously collects
opportunities from configured sources, normalizes them into a common schema, deduplicates,
filters and ranks them against each user's profile, and sends periodic digest notifications.
Users track opportunities through a status pipeline: Found → Saved → Applied → Interview →
Rejected/Accepted.

## Stack

- **Backend:** Node.js + Express
- **DB:** Supabase (managed Postgres) accessed via Prisma, using the connection pooler URL
- **Auth:** Supabase Auth (do NOT implement custom JWT/bcrypt auth — verify Supabase JWTs in
  Express middleware instead)
- **Frontend:** React + Vite + Tailwind, React Query for data fetching
- **Scheduler/worker:** node-cron running as a separate long-lived process (Render/Railway), NOT
  a Supabase Edge Function — the pipeline is too complex for `pg_cron`
- **Collectors:** `rss-parser` for RSS sources, `axios` for JSON API sources, `playwright`/`cheerio`
  for permitted scraping
- **Dedup:** fuzzy string matching (`string-similarity` or similar) on normalized title + company
- **Notifications:** Resend (or SendGrid) free tier for email digests
- **Hosting:** Vercel (frontend), Render/Railway (backend + worker), Supabase (DB + auth)
- Target cost: **$0** — always prefer free-tier-compatible libraries and services.

## Repo structure

```
/opportunity-hunter
  /backend
    /src
      /collectors      pluggable job source collectors (RSS, API, scraping)
      /normalizer       raw source data -> common Job schema
      /dedup            fuzzy-match duplicate detection
      /filters          rule-based filtering engine
      /ranking          scoring engine
      /scheduler        cron jobs (6h pipeline)
      /notifications     email/digest sender
      /db               Prisma schema, migrations
      /routes           REST API endpoints
      /auth             Supabase JWT verification middleware
    server.js
    .env.example
  /frontend
    /src
      /pages
      /components
      /api              fetch/axios wrappers to backend
  README.md
```

## Core data model

```
Job { id, title, company, location, description, url, source, date_posted, deadline,
      technologies[], raw_hash }
RawJob { id, source_id, payload (JSON), fetched_at }
Source { id, name, type: api|rss|scrape, url, config (JSON field-mapping), active }
UserProfile { id, role, technologies[], location_pref, experience_level, keywords[] }
UserJobStatus { user_id, job_id, status: new|saved|applied|ignored|expired, match_score,
                stage: found|saved|applied|interview|rejected|accepted }
```

## Pipeline (runs every 6 hours via the scheduler worker)

1. Fetch all active sources → store in `raw_jobs`
2. Normalize → common `Job` schema (per-source field mapping, technology keyword extraction)
3. Deduplicate (fuzzy match title+company across sources, merge, keep all source URLs)
4. For each user: filter (their active rules) → rank (weighted scoring, 0–100%)
5. Insert new `UserJobStatus` rows with status `new`
6. Trigger notification step (email digest of top matches)

## Rules for the agent

1. **One feature/prompt per change.** Don't bundle unrelated changes into one diff — I review
   every change before moving to the next step.
2. **Never touch page layout, JSX structure, or styling in `/frontend/src/pages` or
   `/components` unless explicitly asked.** I design the pages myself. Wire logic and data only;
   leave visual/layout decisions alone.
3. **Use Supabase Auth**, not custom auth. Frontend uses the Supabase client SDK; backend verifies
   Supabase-issued JWTs.
4. **Use Row Level Security (RLS)** on Supabase tables where per-user data isolation matters
   (e.g. `UserJobStatus`) instead of only enforcing it in application code.
5. **Keep ranking weights configurable** in a single config file, not hardcoded inline.
6. **Write tests for `/dedup` and `/ranking`** specifically — these are the highest-risk areas
   (false duplicate merges, bad scores silently corrupting matches).
7. **Log pipeline stage durations and item counts** in the scheduler so failures are traceable.
8. **Every collector must implement the same interface** (`fetch() -> RawJob[]`) so new sources
   can be added without touching the pipeline itself.
9. **Don't introduce paid services or libraries requiring a paid tier.** If a free-tier limit is
   relevant (e.g. Supabase free project pausing after inactivity, email sending caps), note it in
   a comment rather than silently assuming unlimited usage.
10. **Explain non-obvious decisions in code comments**, not just in the PR description — I need to
    be able to review the reasoning directly in the diff.