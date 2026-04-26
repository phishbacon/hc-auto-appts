import type { Slot } from "@/lib/types";

// Regular branch hours (Bran001-Bran016): 8:00 AM - 3:30 PM in 30-min intervals.
// Mirrors `populateRegularHours` in the HCTax appointments page.
export const REGULAR_SLOTS: readonly Slot[] = [
  { time: "8:00 AM", value: "800AM" },
  { time: "8:30 AM", value: "830AM" },
  { time: "9:00 AM", value: "900AM" },
  { time: "9:30 AM", value: "930AM" },
  { time: "10:00 AM", value: "1000AM" },
  { time: "10:30 AM", value: "1030AM" },
  { time: "11:00 AM", value: "1100AM" },
  { time: "11:30 AM", value: "1130AM" },
  { time: "12:00 PM", value: "1200PM" },
  { time: "12:30 PM", value: "1230PM" },
  { time: "1:00 PM", value: "100PM" },
  { time: "1:30 PM", value: "130PM" },
  { time: "2:00 PM", value: "200PM" },
  { time: "2:30 PM", value: "230PM" },
  { time: "3:00 PM", value: "300PM" },
  { time: "3:30 PM", value: "330PM" },
] as const;

export const REGULAR_SLOT_VALUES = new Set(REGULAR_SLOTS.map((s) => s.value));
