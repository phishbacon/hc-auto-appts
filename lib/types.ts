export type Branch = {
  id: string; // e.g. "Bran001"
  name: string; // e.g. "Bay Area"
  address: string;
  lat: number;
  lng: number;
  mapsLink: string;
  email: string;
};

export type Slot = {
  time: string; // display, e.g. "8:00 AM"
  value: string; // server-side value, e.g. "800AM"
};

export type DayAvailability = {
  branchId: string;
  date: string; // ISO yyyy-mm-dd
  slots: Slot[]; // available slots only
};

export type AvailabilitySnapshot = {
  generatedAt: string; // ISO timestamp
  transactionCode: string; // e.g. "Trans002"
  days: DayAvailability[];
};

export type RefreshSummary = {
  generatedAt: string;
  transactionCode: string;
  branchCount: number;
  daysWithAvailability: number;
  totalSlots: number;
  durationMs: number;
  errors: { branchId: string; date?: string; error: string }[];
};
