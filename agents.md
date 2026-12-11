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