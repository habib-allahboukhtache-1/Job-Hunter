# Job Hunter

> **Automated job & internship discovery platform** that collects opportunities from 100+ live sources, deduplicates them, scores them against your profile (`0–100%`), and delivers curated digests — all on a **$0 free-tier stack**.

![React](https://img.shields.io/badge/React-19-123F30?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-8-C8664A?style=flat-square&logo=vite)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-v4-D9A05B?style=flat-square&logo=tailwindcss)
![Express](https://img.shields.io/badge/Express-5-123F30?style=flat-square&logo=express)
![Prisma](https://img.shields.io/badge/Prisma-5-0C2C21?style=flat-square&logo=prisma)
![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_Postgres-1D7A56?style=flat-square&logo=supabase)

---

## Why Job Hunter?

Stop refreshing 15 job boards every day. **Job Hunter** runs an automated background pipeline that discovers, normalizes, deduplicates, filters, and ranks real opportunities for you:

- **Automated 6-Hour Pipeline + Manual Scan Now:** Collects fresh listings from APIs, RSS feeds, and career boards every 6 hours, or on demand from the Dashboard (rate-limited).
- **Fuzzy Deduplication:** Merges identical roles across multiple sources while preserving source links.
- **Weighted Match Scoring (`0–100%`):** Scores every role against your target role, tech stack, experience level, location preference, and keywords.
- **Warm Glassmorphism UI + Dark Mode:** Frosted glass cards, animated aurora background, score-colored match rings, `Cmd/Ctrl + K` command palette, keyboard shortcuts (`J`/`K`/`S`/`I`/`A`/`/`), and `prefers-reduced-motion` support.
- **Email Digests:** Compiles your top un-notified matches into HTML email briefs via **Resend**.
- **Row-Level Security:** Powered by **Supabase Auth** + Postgres RLS so each user's saved/applied pipeline stays private.

---

## Architecture & Pipeline

```mermaid
flowchart LR
  S["Active Sources<br/>(API / RSS / HN)"] --> C["Collectors"]
  C --> N["Normalizer &<br/>Tech Extractor"]
  N --> D["Fuzzy<br/>Deduplicator"]
  D --> F["Per-User Filter<br/>& Ranking Engine"]
  F --> DB[("Supabase Postgres<br/>(Prisma + RLS)")]
  DB --> E["Resend Email<br/>Digest"]
  DB --> UI["React + Vite<br/>Dashboard"]
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, Framer Motion (`LazyMotion`), TanStack React Query, Lucide Icons |
| **Backend** | Node.js, Express 5, `node-cron`, `axios`, `rss-parser`, `string-similarity`, `express-rate-limit` |
| **Database & Auth** | Supabase (Managed Postgres + Auth + RLS) via Prisma ORM |
| **Notifications** | Resend (`RESEND_API_KEY`) |
| **Testing & Lint** | Jest (backend dedup, filters, ranking, integration), Oxlint (frontend) |

---

## Project Structure

```text
job-hunter/
├── backend/
│   ├── prisma/              # Prisma schema, migrations, seed
│   ├── src/
│   │   ├── auth/            # Supabase JWT verification middleware
│   │   ├── collectors/      # Pluggable API, RSS, HackerNews collectors
│   │   ├── dedup/           # Fuzzy title + company deduplication + tests
│   │   ├── filters/         # Rule-based filtering engine + tests
│   │   ├── middleware/      # Rate limiter & error handler
│   │   ├── normalizer/      # Common Job schema & tech keyword extraction
│   │   ├── notifications/   # Resend digest sender & HTML template
│   │   ├── ranking/         # Configurable weighted scoring engine + tests
│   │   ├── routes/          # REST API endpoints (/jobs, /profile, /filters, /worker)
│   │   └── scheduler/       # 6h pipeline worker & instant user matcher
│   ├── scheduler.js         # Standalone node-cron worker entrypoint
│   └── server.js            # Express API server entrypoint
├── frontend/
│   ├── public/              # Favicon, robots.txt, sitemap.xml
│   ├── src/
│   │   ├── api/             # Axios client, Supabase SDK, React Query hooks
│   │   ├── components/      # GlassCard, GlassButton, MatchRing, AppShell, CommandPalette, etc.
│   │   ├── context/         # AuthContext, ThemeContext, ToastContext
│   │   ├── hooks/           # usePageMeta SEO hook
│   │   └── pages/           # Landing, LoginSignup, Dashboard, ProfileSetup, FiltersSettings, etc.
│   ├── vercel.json          # Security headers, SPA rewrites, asset caching
│   └── vite.config.js       # Rolldown manualChunks + Gzip/Brotli compression
└── .env.example             # Environment variable template
```

---

## Local Development

### 1. Environment Variables
Copy `.env.example` to `.env.local` at the project root (and configure `frontend/.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`):
```bash
cp .env.example .env.local
```

### 2. Install & Run Backend
```bash
cd backend
npm install
npx prisma generate
npm run dev
```
The API server starts on `http://localhost:4000`.

### 3. Install & Run Frontend
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL printed in your terminal (default `http://localhost:5173`).

### 4. (Optional) Run Cron Worker Locally
```bash
cd backend
npm run worker
```

### 5. Run Tests & Production Build
```bash
# Backend unit & integration tests
cd backend && npm test

# Frontend lint & production build
cd frontend && npm run lint && npm run build
```

---

## $0 Free-Tier Deployment

1. **Database & Auth:** Supabase Free Tier (connection pooler `DATABASE_URL` + `DIRECT_URL` for migrations).
2. **Frontend:** Vercel Hobby Tier (Root Directory: `frontend`, set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL`).
3. **Backend API:** Render Free Web Service (Root Directory: `backend`, Build: `npm install && npx prisma generate`, Start: `npm start`).
4. **6-Hour Scheduler:** [cron-job.org](https://cron-job.org) sending `POST https://<your-backend>/api/worker/run` every 6 hours with header `Authorization: Bearer <CRON_SECRET>`.
5. **Email Digests:** Resend Free Tier (`RESEND_API_KEY`; set `RESEND_FROM_EMAIL` once your domain is verified).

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
