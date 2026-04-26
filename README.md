# Harris County Auto Appointments

Aggregates available auto appointment slots across all 16 Harris County (Houston, TX) Tax
Office branches and shows them in a single calendar so you don't have to click through
each branch on hctax.net to find an opening.

> Supported transactions: **Renewal/Replacement (Trans001)**, **New Resident (Trans002)**,
> **Title Transfer (Trans003)**, and **Disabled Placard (Trans006)** — all of which are
> served by the 16 regular branches (Bran001–Bran016). Specialty transactions
> (Special Plate, NMVITS, Hold File) are out of scope because they only run at
> Bran017/Bran019.
>
> Booking is **not** automated. The app deep-links to hctax.net for the actual booking step.

## How it works

1. A scheduled job (every 15 min) hits `/api/cron/refresh`, which scrapes the public
   `getDateToBlockByBranch` and `getTimeByCnt` endpoints on hctax.net for each of the
   16 regular branches (Bran001–Bran016), assembles an availability snapshot, and stores
   it in Upstash Redis.
2. The web UI loads `/api/availability` once on page load, renders a calendar with
   availability badges, and lets the user filter by distance from their current location.
3. Clicking a date → list of branches with openings, sorted by distance.
4. Clicking a branch → list of available time slots + a button to open hctax.net to book.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind v4 + shadcn/ui (Base UI based) + `next-themes` for dark mode
- Upstash Redis for the snapshot cache (with in-memory fallback for local dev)
- `p-limit` for scraper concurrency control
- GitHub Actions for the 15-min cron

## Local development

```bash
pnpm install
cp .env.example .env.local   # optional; set CRON_SECRET if you want to require auth locally
pnpm dev
```

Open http://localhost:3000.

On first load you'll see "no availability snapshot yet". Trigger a refresh:

```bash
# without CRON_SECRET in dev: just hit it
curl http://localhost:3000/api/cron/refresh

# with CRON_SECRET set:
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/refresh
```

The first refresh takes ~30–60s (scrapes ~16 branches × ~22 weekdays of slot data).
Without Upstash configured it caches in process memory, so the snapshot disappears
when you restart `pnpm dev`.

## Deploy (Vercel + GitHub Actions)

1. Push this repo to GitHub.
2. Import it into Vercel.
3. In **Vercel → Storage**, create an Upstash Redis instance and connect it to the
   project. This injects `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
4. In **Vercel → Settings → Environment Variables**, add `CRON_SECRET` (any random string,
   e.g. `openssl rand -hex 32`).
5. In **GitHub → Settings → Secrets and variables → Actions**, add:
   - `APP_URL` — your Vercel deployment URL (e.g. `https://hc-auto-appts.vercel.app`)
   - `CRON_SECRET` — the same value as in Vercel.
6. The workflow at `.github/workflows/refresh.yml` runs every 15 min and POSTs to
   `${APP_URL}/api/cron/refresh` with `Authorization: Bearer ${CRON_SECRET}`.

To trigger a refresh manually: GitHub repo → Actions → Refresh availability → Run workflow.

## Project layout

```
app/
  page.tsx                        # calendar home
  date/[date]/page.tsx            # branches with availability for a date
  date/[date]/[branchId]/page.tsx # time slots + booking deep-link
  api/availability/route.ts       # GET cached snapshot
  api/cron/refresh/route.ts       # POST/GET (Bearer-gated) → run scraper, save snapshot
lib/
  branches.ts                     # 16 branch records (lat/lng parsed from official maps links)
  scraper/                        # throttled HTTP client + parsers + orchestrator
  cache.ts                        # Upstash Redis with in-memory fallback
  geo.ts                          # haversine distance
  availability.ts                 # snapshot → UI helpers
  userPrefs.ts                    # localStorage hooks for location + radius
  useSnapshot.ts                  # client hook for /api/availability
components/                       # UI components (theme toggle, location, radius, etc.)
```

## Notes / caveats

- The HCTax server only tells us which slots are **disabled** for a given date+branch;
  it does not return a remaining-capacity count. Available = (hardcoded grid) − disabled.
- "Regular" branch hours are hardcoded: 8:00 AM – 3:30 PM in 30-minute intervals
  (16 slots/day). Mirrors `populateRegularHours` in the upstream page.
- We skip Bran017 (Special Plates), Bran018 (unused), and Bran019 (Hold File) since
  they handle different transaction types.
- The scraper hits ~350 endpoints per refresh. If hctax.net rate-limits you, lower
  `concurrency` or raise `perRequestDelayMs` in `lib/scraper/enumerate.ts`.
