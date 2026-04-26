"use client";

import { useCallback, useEffect, useState } from "react";
import type { LatLng } from "@/lib/geo";
import {
  DEFAULT_TRANSACTION,
  isSupportedTransaction,
  type TransactionCode,
} from "@/lib/transactions";

const LOCATION_KEY = "hcauto:location:v1";
const RADIUS_KEY = "hcauto:radius:v1";
const TRANSACTION_KEY = "hcauto:transaction:v1";

export const DEFAULT_RADIUS_MI = 10;
export const MIN_RADIUS_MI = 1;
export const MAX_RADIUS_MI = 50;

export type StoredLocation = LatLng & { savedAt: string };

export function useUserLocation() {
  const [location, setLocation] = useState<StoredLocation | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCATION_KEY);
      if (raw) setLocation(JSON.parse(raw) as StoredLocation);
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  const request = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("Geolocation not supported by this browser.");
      return;
    }
    setRequesting(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next: StoredLocation = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          savedAt: new Date().toISOString(),
        };
        try {
          localStorage.setItem(LOCATION_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        setLocation(next);
        setRequesting(false);
      },
      (err) => {
        setError(err.message);
        setRequesting(false);
      },
      { maximumAge: 60_000, timeout: 10_000 },
    );
  }, []);

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(LOCATION_KEY);
    } catch {
      // ignore
    }
    setLocation(null);
  }, []);

  return { location, hydrated, error, requesting, request, clear };
}

export function useRadius() {
  const [radius, setRadiusState] = useState<number>(DEFAULT_RADIUS_MI);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(RADIUS_KEY);
      if (raw) {
        const n = Number(raw);
        if (Number.isFinite(n) && n >= MIN_RADIUS_MI && n <= MAX_RADIUS_MI) {
          setRadiusState(n);
        }
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  const setRadius = useCallback((n: number) => {
    const clamped = Math.max(MIN_RADIUS_MI, Math.min(MAX_RADIUS_MI, Math.round(n)));
    setRadiusState(clamped);
    try {
      localStorage.setItem(RADIUS_KEY, String(clamped));
    } catch {
      // ignore
    }
  }, []);

  return { radius, setRadius, hydrated };
}

export function useTransaction() {
  const [transaction, setTransactionState] =
    useState<TransactionCode>(DEFAULT_TRANSACTION);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(TRANSACTION_KEY);
      if (raw && isSupportedTransaction(raw)) {
        setTransactionState(raw);
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  const setTransaction = useCallback((code: TransactionCode) => {
    setTransactionState(code);
    try {
      localStorage.setItem(TRANSACTION_KEY, code);
    } catch {
      // ignore
    }
  }, []);

  return { transaction, setTransaction, hydrated };
}
