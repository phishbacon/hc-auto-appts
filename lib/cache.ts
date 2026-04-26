import { Redis } from "@upstash/redis";
import type { AvailabilitySnapshot } from "@/lib/types";

// Slot data is identical regardless of transaction (the upstream endpoints
// don't take a transaction param), so we cache one shared snapshot covering
// all 16 regular branches. Per-transaction filtering happens client-side.
const SNAPSHOT_KEY = "hcauto:snapshot:regular";

let redis: Redis | null = null;
function getRedis(): Redis | null {
  if (redis) return redis;
  const url =
    process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL ?? "";
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN ?? "";
  if (!url || !token) return null;
  redis = new Redis({ url, token });
  return redis;
}

// In-memory fallback (single-process; only useful for local dev).
const memory = new Map<string, string>();

export async function saveSnapshot(snapshot: AvailabilitySnapshot): Promise<void> {
  const json = JSON.stringify(snapshot);
  const r = getRedis();
  if (r) {
    await r.set(SNAPSHOT_KEY, json);
    return;
  }
  memory.set(SNAPSHOT_KEY, json);
}

export async function loadSnapshot(): Promise<AvailabilitySnapshot | null> {
  const r = getRedis();
  if (r) {
    const raw = await r.get<string | AvailabilitySnapshot>(SNAPSHOT_KEY);
    if (!raw) return null;
    if (typeof raw === "string") return JSON.parse(raw) as AvailabilitySnapshot;
    return raw;
  }
  const raw = memory.get(SNAPSHOT_KEY);
  return raw ? (JSON.parse(raw) as AvailabilitySnapshot) : null;
}

export function isUsingMemoryCache(): boolean {
  return getRedis() === null;
}
