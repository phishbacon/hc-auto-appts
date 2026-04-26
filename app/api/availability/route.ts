import { NextResponse } from "next/server";
import { loadSnapshot } from "@/lib/cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await loadSnapshot();
  if (!snapshot) {
    return NextResponse.json(
      { ok: false, error: "no snapshot yet" },
      { status: 503 },
    );
  }
  return NextResponse.json({ ok: true, snapshot });
}
