// Fetches the HCTax appointments page and extracts the hardcoded
// `closedDatesDB` literal embedded in its JavaScript. This list is the
// source of truth the upstream UI uses to grey out closed dates (every
// Wednesday + federal holidays + special closures). The per-branch
// getDateToBlockByBranch endpoint does NOT include these dates, so we
// must apply them ourselves.

import { sleep } from "./client";

const PAGE_URL = "https://www.hctax.net/Auto/Appointments/Appointment";

const HEADERS: HeadersInit = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml",
  "Accept-Language": "en-US,en;q=0.9",
};

export async function fetchGlobalClosedDates(opts: {
  timeoutMs?: number;
  retries?: number;
} = {}): Promise<Set<string>> {
  const { timeoutMs = 20_000, retries = 2 } = opts;

  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), timeoutMs);
    try {
      const res = await fetch(PAGE_URL, {
        method: "GET",
        headers: HEADERS,
        signal: ac.signal,
        cache: "no-store",
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status} for appointments page`);
      const html = await res.text();
      return parseClosedDatesDb(html);
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < retries) await sleep(400 * (attempt + 1));
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("fetchGlobalClosedDates failed");
}

/**
 * The literal in the page looks like:
 *   var closedDatesDB = [[[04,29,2026],[05,06,2026],...]].toString();
 * We extract any sequence of `[mm,dd,yyyy]` triples following the assignment.
 */
export function parseClosedDatesDb(html: string): Set<string> {
  const out = new Set<string>();
  // Match the largest closedDatesDB literal in the file; multiple may exist
  // (the page declares it once for the general date picker and again for
  // the per-branch picker — they're identical, so picking either is fine).
  const re = /closedDatesDB\s*=\s*\[\s*\[([\s\S]*?)\]\s*\]\s*\.toString\(\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const tripleRe = /\[\s*(\d{1,2})\s*,\s*(\d{1,2})\s*,\s*(\d{4})\s*\]/g;
    let t: RegExpExecArray | null;
    while ((t = tripleRe.exec(m[1])) !== null) {
      const [, mm, dd, yyyy] = t;
      out.add(
        `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`,
      );
    }
  }
  return out;
}
