"use client";

import { useCallback, useEffect, useState } from "react";
import type { AvailabilitySnapshot } from "@/lib/types";

export type SnapshotState =
  | { status: "loading" }
  | { status: "ready"; snapshot: AvailabilitySnapshot }
  | { status: "error"; error: string };

export function useSnapshot(): SnapshotState & { refresh: () => void } {
  const [state, setState] = useState<SnapshotState>({ status: "loading" });
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    fetch("/api/availability", { cache: "no-store" })
      .then(async (r) => {
        const json = (await r.json()) as
          | { ok: true; snapshot: AvailabilitySnapshot }
          | { ok: false; error: string };
        if (cancelled) return;
        if (!r.ok || !json.ok) {
          setState({
            status: "error",
            error: !json.ok ? json.error : `HTTP ${r.status}`,
          });
        } else {
          setState({ status: "ready", snapshot: json.snapshot });
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setState({
          status: "error",
          error: err instanceof Error ? err.message : String(err),
        });
      });
    return () => {
      cancelled = true;
    };
  }, [tick]);

  return { ...state, refresh };
}
