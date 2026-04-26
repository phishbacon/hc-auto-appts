import pLimit from "p-limit";
import { BRANCHES } from "@/lib/branches";
import type {
  AvailabilitySnapshot,
  DayAvailability,
  RefreshSummary,
} from "@/lib/types";
import { hctaxPost, sleep } from "./client";
import { parseBlockedDates } from "./parseBlockedDates";
import { availableSlots } from "./parseTimeSlots";
import { fetchGlobalClosedDates } from "./parseGlobalClosures";

export type EnumerateOptions = {
  /** How many days into the future to scan (calendar days). Default 30. */
  horizonDays?: number;
  /** Per-branch + per-day request concurrency. Default 5. */
  concurrency?: number;
  /** Delay (ms) inserted between sequential per-day requests in a branch. Default 200. */
  perRequestDelayMs?: number;
};

const DEFAULTS: Required<EnumerateOptions> = {
  horizonDays: 30,
  concurrency: 5,
  perRequestDelayMs: 200,
};

/**
 * Enumerate availability across all 16 regular branches (Bran001..Bran016).
 * The upstream slot endpoints don't take a transaction — the same data is
 * reused for every "regular" transaction code (Trans001/002/003/006).
 */
export async function enumerateAvailability(
  transactionCode: string = "regular",
  options: EnumerateOptions = {},
): Promise<{ snapshot: AvailabilitySnapshot; summary: RefreshSummary }> {
  const opts = { ...DEFAULTS, ...options };
  const startedAt = Date.now();
  const errors: RefreshSummary["errors"] = [];

  const candidateDates = upcomingWeekdays(opts.horizonDays);
  const limit = pLimit(opts.concurrency);

  // Fetch the global closed-dates list embedded in the appointments page.
  // This includes Wednesdays and federal holidays, which the per-branch
  // getDateToBlockByBranch endpoint does NOT report. The upstream UI
  // applies this list client-side; we mirror that behavior server-side.
  let globalClosed: Set<string> = new Set();
  try {
    globalClosed = await fetchGlobalClosedDates();
  } catch (err) {
    errors.push({ branchId: "(global)", error: errorMessage(err) });
  }

  const allDays: DayAvailability[] = [];

  await Promise.all(
    BRANCHES.map((branch) =>
      limit(async () => {
        try {
          const blockedRaw = await hctaxPost("getDateToBlockByBranch", {
            branch: branch.id,
          });
          const blocked = parseBlockedDates(blockedRaw);

          const datesToCheck = candidateDates.filter(
            (d) => !blocked.has(d) && !globalClosed.has(d),
          );
          for (const iso of datesToCheck) {
            try {
              const slotsRaw = await hctaxPost("getTimeByCnt", {
                date: isoToMdyyyy(iso),
                branch: branch.id,
              });
              const slots = availableSlots(slotsRaw);
              if (slots.length > 0) {
                allDays.push({ branchId: branch.id, date: iso, slots });
              }
            } catch (err) {
              errors.push({
                branchId: branch.id,
                date: iso,
                error: errorMessage(err),
              });
            }
            if (opts.perRequestDelayMs > 0) {
              await sleep(opts.perRequestDelayMs);
            }
          }
        } catch (err) {
          errors.push({ branchId: branch.id, error: errorMessage(err) });
        }
      }),
    ),
  );

  // Stable sort: by date then branchId.
  allDays.sort((a, b) =>
    a.date === b.date ? a.branchId.localeCompare(b.branchId) : a.date.localeCompare(b.date),
  );

  const generatedAt = new Date().toISOString();
  const snapshot: AvailabilitySnapshot = {
    generatedAt,
    transactionCode,
    days: allDays,
  };

  const summary: RefreshSummary = {
    generatedAt,
    transactionCode,
    branchCount: BRANCHES.length,
    daysWithAvailability: allDays.length,
    totalSlots: allDays.reduce((acc, d) => acc + d.slots.length, 0),
    durationMs: Date.now() - startedAt,
    errors,
  };

  return { snapshot, summary };
}

/** Returns ISO yyyy-mm-dd strings for the next N days, weekdays only, starting tomorrow. */
function upcomingWeekdays(horizonDays: number): string[] {
  const out: string[] = [];
  const now = new Date();
  // Start tomorrow (HCTax doesn't allow same-day in most cases).
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  for (let i = 0; i < horizonDays; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const dow = d.getDay();
    if (dow === 0 || dow === 6) continue; // skip Sun/Sat
    out.push(toIso(d));
  }
  return out;
}

function toIso(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/** Convert "yyyy-mm-dd" to "mm/dd/yyyy" (the format HCTax expects). */
function isoToMdyyyy(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${m}/${d}/${y}`;
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}
