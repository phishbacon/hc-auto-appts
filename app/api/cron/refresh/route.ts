import { NextResponse, type NextRequest } from "next/server";
import { enumerateAvailability } from "@/lib/scraper/enumerate";
import { saveSnapshot } from "@/lib/cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Vercel hobby tier max is 60s; scraper does ~350 sequential-per-branch calls
// across 5 concurrent branches with 200ms gaps. Should fit.
export const maxDuration = 60;

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    // If unset locally, allow only in development.
    return process.env.NODE_ENV !== "production";
  }
  const auth = request.headers.get("authorization") ?? "";
  if (auth === `Bearer ${secret}`) return true;
  // Vercel Cron sends ?secret= or x-vercel-cron header; we accept Bearer only.
  return false;
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return runRefresh();
}

// Allow GET for easy manual triggering / GitHub Actions curl with header only.
export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return runRefresh();
}

async function runRefresh() {
  try {
    const { snapshot, summary } = await enumerateAvailability();
    await saveSnapshot(snapshot);
    return NextResponse.json({ ok: true, summary });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
