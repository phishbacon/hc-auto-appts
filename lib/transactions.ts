// Harris County Tax Office auto appointment transaction codes.
//
// Branch eligibility per transaction is encoded client-side on the upstream
// hctax.net page (see reference HTML lines 1440-1567, 2275-2494):
//   - Trans001 / Trans002 / Trans003 / Trans006 → all 16 regular branches
//     (Bran001..Bran016).
//   - Trans005 (Special Plate)  → Bran017 only (Downtown 2nd Floor).
//   - Trans011 (NMVITS / State Rejection) → Bran017 only.
//   - Trans012 (Hold File) → Bran019 only.
//
// The slot-availability endpoints (`getDateToBlockByBranch`, `getTimeByCnt`)
// only take a branch — never a transaction — so a single snapshot of the 16
// regular branches serves all four "regular" transactions.
//
// MVP scope is limited to the regular-branch transactions. The single-
// specialty transactions are exposed in the type but flagged unsupported.

import { BRANCHES } from "@/lib/branches";

export const TRANSACTIONS = {
  Trans001: "Renewal / Replacement",
  Trans002: "New Resident (First time TX registration)",
  Trans003: "Title Transfer",
  Trans005: "Special Plate",
  Trans006: "Disabled Placard",
  Trans011: "NMVITS / State Rejection",
  Trans012: "Hold File",
} as const;

export type TransactionCode = keyof typeof TRANSACTIONS;

export const DEFAULT_TRANSACTION: TransactionCode = "Trans002";

/** Transactions whose eligible branches are the 16 regular ones we scrape. */
export const SUPPORTED_TRANSACTIONS: readonly TransactionCode[] = [
  "Trans001",
  "Trans002",
  "Trans003",
  "Trans006",
] as const;

/** Branches we cannot serve in MVP because they live outside Bran001..Bran016. */
const SPECIALTY_BRANCH_BY_TRANS: Partial<Record<TransactionCode, string>> = {
  Trans005: "Bran017",
  Trans011: "Bran017",
  Trans012: "Bran019",
};

const REGULAR_BRANCH_IDS: readonly string[] = BRANCHES.map((b) => b.id);

/** Returns the branch IDs eligible for the given transaction code. */
export function eligibleBranchIds(code: TransactionCode): readonly string[] {
  if (SPECIALTY_BRANCH_BY_TRANS[code]) {
    return [SPECIALTY_BRANCH_BY_TRANS[code] as string];
  }
  return REGULAR_BRANCH_IDS;
}

export function isSupportedTransaction(code: string): code is TransactionCode {
  return (SUPPORTED_TRANSACTIONS as readonly string[]).includes(code);
}

export function transactionLabel(code: TransactionCode): string {
  return TRANSACTIONS[code];
}
