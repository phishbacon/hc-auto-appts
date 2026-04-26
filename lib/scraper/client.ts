// Throttled, retrying HTTP client for the HCTax appointments endpoints.
// All endpoints are POST with empty body and require Content-Length: 0.

const BASE = "https://www.hctax.net/Auto/Appointments";

const HEADERS: HeadersInit = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
  "X-Requested-With": "XMLHttpRequest",
  Referer: `${BASE}/Appointment`,
  "Content-Length": "0",
  Accept: "*/*",
};

export type PostOptions = {
  timeoutMs?: number;
  retries?: number;
};

export async function hctaxPost(
  endpoint: string,
  query: Record<string, string>,
  opts: PostOptions = {},
): Promise<string> {
  const { timeoutMs = 15_000, retries = 2 } = opts;
  const qs = new URLSearchParams(query).toString();
  const url = `${BASE}/${endpoint}${qs ? `?${qs}` : ""}`;

  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: HEADERS,
        signal: ac.signal,
        cache: "no-store",
      });
      clearTimeout(timer);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${endpoint}`);
      }
      return (await res.text()).trim();
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < retries) {
        await sleep(300 * (attempt + 1));
      }
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error(`hctaxPost failed: ${endpoint}`);
}

export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
