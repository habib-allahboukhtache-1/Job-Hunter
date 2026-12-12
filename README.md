<div align="center">

# Job Hunter

**Stop refreshing 15 job boards. Let the right opportunities find you.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-job--hunter--psi--three.vercel.app-123F30?style=for-the-badge&logo=vercel&logoColor=white)](https://job-hunter-psi-three.vercel.app/)
[![GitHub Repo](https://img.shields.io/badge/GitHub-Job--Hunter-0C2C21?style=for-the-badge&logo=github&logoColor=white)](https://github.com/habib-allahboukhtache-1/Job-Hunter)

![React 19](https://img.shields.io/badge/React-19-123F30?style=flat-square&logo=react&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-C8664A?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-D9A05B?style=flat-square&logo=tailwindcss&logoColor=white)
![Express 5](https://img.shields.io/badge/Express-5-123F30?style=flat-square&logo=express&logoColor=white)
![Prisma 5](https://img.shields.io/badge/Prisma-5-0C2C21?style=flat-square&logo=prisma&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres_%2B_Auth_%2B_RLS-1D7A56?style=flat-square&logo=supabase&logoColor=white)
![Resend](https://img.shields.io/badge/Resend-Email_Digests-C8664A?style=flat-square)
![Cost](https://img.shields.io/badge/Hosting_Cost-$0_%2F_month-D9A05B?style=flat-square)

**[Launch Live App](https://job-hunter-psi-three.vercel.app/)** · **[Pipeline Architecture](#architecture--pipeline)** · **[API Reference](#api-reference)** · **[Local Setup](#local-development)** · **[$0 Deployment](#0-production-deployment)**

</div>

---

## Overview

**Job Hunter** is a full-stack automated job and internship discovery platform. Every 6 hours (or on demand via **Scan Now**), its backend pipeline collects real listings from APIs, RSS feeds, and niche boards, normalizes them into a unified schema, merges duplicates via fuzzy matching, scores each opportunity from **0–100%** against your profile, and delivers curated email digests — all engineered to run on a **$0 free-tier stack**.

---

## Key Features

| Capability | What It Does |
| --- | --- |
| **Automated 6h Pipeline + Scan Now** | Runs via `node-cron` / `cron-job.org` every 6 hours, plus a rate-limited **Scan Now** button right in the Dashboard. |
| **Instant Profile Matching** | Saving your profile or opening an empty dashboard immediately matches your skills against existing jobs in Postgres. |
| **Fuzzy Deduplication** | Uses `string-similarity` on normalized job titles and companies to merge duplicate cross-board postings while keeping source URLs. |
| **Weighted Match Scoring (`0–100%`)** | Configurable scoring weights (`backend/src/ranking/config.js`) evaluate technologies, keywords, location, and experience level. |
| **Warm Glassmorphism UI + Dark Mode** | Frosted glass surfaces, drifting aurora background, score-tiered `MatchRing`, `Cmd/Ctrl + K` command palette, and `prefers-reduced-motion` support. |
| **Application Stage Tracker** | Track every opportunity through `Found → Saved → Applied → Interview → Rejected / Accepted` with one-click actions and Undo toasts. |
| **Email Digests (Resend)** | Compiles your top un-notified matches into clean HTML briefs and records `DigestRun` history so jobs are never emailed twice. |
| **Row-Level Security (RLS)** | Supabase Auth JWT verification in Express + Postgres RLS policies isolate every user's job pipeline at the database layer. |

---

## Architecture & Pipeline

```mermaid
flowchart LR
  subgraph Sources["1. Active Sources"]
    A1["JSON APIs"]
    A2["RSS Feeds"]
    A3["Hacker News"]
  end

  subgraph Engine["2. Processing Engine"]
    C["Pluggable Collectors"]
    N["Normalizer &<br/>Tech Extractor"]
    D["Fuzzy Deduplicator"]
    R["Per-User Filter<br/>& Ranking (0-100%)"]
  end

  subgraph Delivery["3. Storage & Delivery"]
    DB[("Supabase Postgres<br/>(Prisma + RLS)")]
    E["Resend HTML<br/>Email Digest"]
    UI["Vercel React + Vite<br/>Glass Dashboard"]
  end

  A1 & A2 & A3 --> C --> N --> D --> R --> DB
  DB --> E
  DB --> UI
```

### Opportunity Lifecycle

```mermaid
stateDiagram-v2
  [*] --> Found
  Found --> Saved: Save
  Found --> Applied: Apply
  Found --> Ignored: Ignore
  Saved --> Applied: Apply
  Applied --> Interview: Advance Stage
  Interview --> Accepted: Offer
  Interview --> Rejected: Closed
```

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, Framer Motion (`LazyMotion`), TanStack React Query, Lucide React, Canvas Confetti |
| **Backend** | Node.js, Express 5, `node-cron`, `axios`, `rss-parser`, `string-similarity`, `express-rate-limit` |
| **Database & Auth** | Supabase (Managed Postgres, Auth, Row-Level Security) + Prisma ORM (`5.x`) |
| **Email** | Resend (`resend` SDK) |
| **Build & Quality** | Jest (backend dedup, filters, ranking, integration tests), Oxlint, Vite Rolldown `manualChunks` + Gzip/Brotli |

---

## API Reference

All endpoints are mounted under `/api` (protected routes verify Supabase JWTs via `requireAuth`):

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/worker/run` | `CRON_SECRET` | Trigger full scrape, dedup, match, and digest pipeline (`202 Accepted`) |
| `POST` | `/api/worker/scan` | User JWT | User-triggered manual scan with 10-minute cooldown |
| `GET` | `/api/jobs/summary` | User JWT | Counts by status (`new`, `saved`, `applied`, `ignored`, `expired`) |
| `GET` | `/api/jobs?status=` | User JWT | Fetch ranked matches for a tab |
| `PATCH` | `/api/jobs/:job_id/status` | User JWT | Update `status` / pipeline `stage` |
| `GET` | `/api/digests` | User JWT | Fetch past email digest runs |
| `GET` / `PUT` | `/api/profile` | User JWT | Read or update user profile (triggers instant match) |
| `GET` / `PUT` | `/api/filters` | User JWT | Read or update filtering rules |
| `GET` | `/api/sources` | User JWT | List configured job sources |
| `POST` / `PATCH` | `/api/sources` | Admin JWT | Create or toggle job sources |

---

## Keyboard Shortcuts (Dashboard)

| Shortcut | Action |
| --- | --- |
| `J` / `K` | Move between job cards |
| `S` | Save focused job |
| `I` | Ignore focused job |
| `A` | Apply to focused job |
| `/` | Focus search bar |
| `Cmd / Ctrl + K` | Open command palette |
| `?` | Show shortcuts modal |

---

## Project Structure

```text
job-hunter/
├── backend/
│   ├── prisma/                  # Prisma schema, migrations (incl. RLS), seed
│   ├── src/
│   │   ├── auth/                # Supabase JWT verification & Admin middleware
│   │   ├── collectors/          # Pluggable API, RSS, HackerNews collectors
│   │   ├── dedup/               # Fuzzy title + company deduplication + Jest tests
│   │   ├── filters/             # Rule-based filtering engine + Jest tests
│   │   ├── middleware/          # Rate limiter & global error handler
│   │   ├── normalizer/          # Common Job schema & tech keyword extraction
│   │   ├── notifications/       # Resend digest sender & HTML template
│   │   ├── ranking/             # Configurable weighted scoring engine + Jest tests
│   │   ├── routes/              # Express REST API endpoints
│   │   └── scheduler/           # 6h pipeline worker & instant user matcher
│   ├── scheduler.js             # Standalone node-cron worker entrypoint
│   └── server.js                # Express API server entrypoint
├── frontend/
│   ├── public/                  # Favicon, robots.txt, sitemap.xml
│   ├── src/
│   │   ├── api/                 # Axios client, Supabase SDK, React Query hooks
│   │   ├── components/          # GlassCard, GlassButton, MatchRing, AppShell, CommandPalette
│   │   ├── context/             # AuthContext, ThemeContext, ToastContext
│   │   ├── hooks/               # usePageMeta SEO hook
│   │   └── pages/               # Landing, LoginSignup, Dashboard, ProfileSetup, FiltersSettings, etc.
│   ├── vercel.json              # CSP security headers, SPA rewrites, asset caching
│   └── vite.config.js           # Rolldown manualChunks + Gzip/Brotli compression
└── .env.example                 # Environment variable template
```

---

## Local Development

### 1. Configure Environment
Copy `.env.example` to `.env.local` at the project root and set `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` in `frontend/.env.local`:
```bash
cp .env.example .env.local
```

### 2. Start Backend API (`localhost:4000`)
```bash
cd backend
npm install
npx prisma generate
npm run dev
```

### 3. Start Frontend (`localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

### 4. Run Tests & Production Build
```bash
# Backend unit & integration tests
cd backend && npm test

# Frontend lint & production build
cd frontend && npm run lint && npm run build
```

---

## $0 Production Deployment

| Service | Role | Configuration |
| --- | --- | --- |
| **[Supabase](https://supabase.com)** | Postgres DB, Auth, RLS | Use pooler URL for `DATABASE_URL`, direct URL for `DIRECT_URL`, and add your Vercel URL to Auth Redirect URLs. |
| **[Render](https://render.com)** | Backend API (Free Web Service) | Root: `backend` · Build: `npm install && npx prisma generate` · Start: `npm start`. |
| **[Vercel](https://vercel.com)** | Frontend SPA (Free Hobby) | Root: `frontend` · Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL`. Live at [job-hunter-psi-three.vercel.app](https://job-hunter-psi-three.vercel.app/). |
| **[cron-job.org](https://cron-job.org)** | 6-Hour Auto-Scanner | `POST https://<render-url>/api/worker/run` every `0 */6 * * *` with `Authorization: Bearer <CRON_SECRET>`. |
| **[Resend](https://resend.com)** | Email Digests | Free tier (3,000 emails/month) via `RESEND_API_KEY` (+ optional `RESEND_FROM_EMAIL`). |
