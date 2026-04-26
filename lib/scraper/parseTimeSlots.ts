import { REGULAR_SLOTS, REGULAR_SLOT_VALUES } from "./slots";
import type { Slot } from "@/lib/types";

// Parses the response of getTimeByCnt.
// The server returns a comma-separated list of slot codes that are FULL/disabled,
// e.g. "800AM,830AM,900AM". Available slots = REGULAR_SLOTS minus the returned set.
// An empty response means all slots are available.

export function parseUnavailableSlotValues(raw: string): Set<string> {
  const set = new Set<string>();
  if (!raw) return set;
  for (const part of raw.split(",")) {
    const v = part.trim();
    if (v && REGULAR_SLOT_VALUES.has(v)) set.add(v);
  }
  return set;
}

export function availableSlots(raw: string): Slot[] {
  const unavailable = parseUnavailableSlotValues(raw);
  return REGULAR_SLOTS.filter((s) => !unavailable.has(s.value)).map((s) => ({
    ...s,
  }));
}
