// Parses the response of getDateToBlockByBranch.
// Format: comma-separated triples wrapped in brackets, e.g.
//   "[07,29,2025],[08,28,2025],[10,15,2025]"
// Each triple is mm,dd,yyyy. Returns a Set of ISO yyyy-mm-dd strings.

export function parseBlockedDates(raw: string): Set<string> {
  const blocked = new Set<string>();
  if (!raw) return blocked;
  const tokens = raw.split(",").map((t) => t.replace(/[\[\]\s]/g, ""));
  for (let i = 0; i + 2 < tokens.length; i += 3) {
    const mm = tokens[i];
    const dd = tokens[i + 1];
    const yyyy = tokens[i + 2];
    if (!/^\d{1,2}$/.test(mm) || !/^\d{1,2}$/.test(dd) || !/^\d{4}$/.test(yyyy)) {
      continue;
    }
    const iso = `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
    blocked.add(iso);
  }
  return blocked;
}
