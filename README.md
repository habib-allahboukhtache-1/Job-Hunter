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