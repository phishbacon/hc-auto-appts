// Helpers for transforming AvailabilitySnapshot for UI consumption.

import { BRANCHES_BY_ID } from "@/lib/branches";
import { haversineMiles, type LatLng } from "@/lib/geo";
import type {
  AvailabilitySnapshot,
  Branch,
  DayAvailability,
} from "@/lib/types";

export type BranchForDay = {
  branch: Branch;
  slots: DayAvailability["slots"];
  distanceMi: number | null;
};

/** Coerce a Set | readonly string[] | undefined to a fast lookup. */
function toBranchSet(
  eligible: ReadonlySet<string> | readonly string[] | undefined,
): ReadonlySet<string> | null {
  if (!eligible) return null;
  if (eligible instanceof Set) return eligible;
  return new Set(eligible);
}

/** Group days by ISO date. */
export function daysByDate(
  snapshot: AvailabilitySnapshot,
  eligible?: ReadonlySet<string> | readonly string[],
): Map<string, DayAvailability[]> {
  const filter = toBranchSet(eligible);
  const map = new Map<string, DayAvailability[]>();
  for (const d of snapshot.days) {
    if (filter && !filter.has(d.branchId)) continue;
    const list = map.get(d.date);
    if (list) list.push(d);
    else map.set(d.date, [d]);
  }
  return map;
}

/** All ISO dates that have at least one branch with availability. */
export function availableDates(
  snapshot: AvailabilitySnapshot,
  eligible?: ReadonlySet<string> | readonly string[],
): Set<string> {
  const filter = toBranchSet(eligible);
  const out = new Set<string>();
  for (const d of snapshot.days) {
    if (filter && !filter.has(d.branchId)) continue;
    out.add(d.date);
  }
  return out;
}

/**
 * For a given date, return branches with availability filtered by radius (if user
 * location provided) and sorted by distance (or by name when no location).
 */
export function branchesForDate(
  snapshot: AvailabilitySnapshot,
  iso: string,
  user: LatLng | null,
  radiusMi: number,
  eligible?: ReadonlySet<string> | readonly string[],
): BranchForDay[] {
  const filter = toBranchSet(eligible);
  const list: BranchForDay[] = [];
  for (const day of snapshot.days) {
    if (day.date !== iso) continue;
    if (filter && !filter.has(day.branchId)) continue;
    const branch = BRANCHES_BY_ID[day.branchId];
    if (!branch) continue;
    const distanceMi = user
      ? haversineMiles(user, { lat: branch.lat, lng: branch.lng })
      : null;
    if (user && distanceMi !== null && distanceMi > radiusMi) continue;
    list.push({ branch, slots: day.slots, distanceMi });
  }
  list.sort((a, b) => {
    if (a.distanceMi !== null && b.distanceMi !== null) {
      return a.distanceMi - b.distanceMi;
    }
    return a.branch.name.localeCompare(b.branch.name);
  });
  return list;
}

/**
 * Filter snapshot to only include days that have at least one eligible branch
 * within radius of the user. Drives the calendar's available-day modifier.
 */
export function availableDatesWithinRadius(
  snapshot: AvailabilitySnapshot,
  user: LatLng | null,
  radiusMi: number,
  eligible?: ReadonlySet<string> | readonly string[],
): Set<string> {
  const filter = toBranchSet(eligible);
  const set = new Set<string>();
  for (const day of snapshot.days) {
    if (filter && !filter.has(day.branchId)) continue;
    const branch = BRANCHES_BY_ID[day.branchId];
    if (!branch) continue;
    if (user) {
      const dist = haversineMiles(user, { lat: branch.lat, lng: branch.lng });
      if (dist > radiusMi) continue;
    }
    set.add(day.date);
  }
  return set;
}
