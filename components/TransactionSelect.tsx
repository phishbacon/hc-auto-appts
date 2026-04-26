"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  SUPPORTED_TRANSACTIONS,
  transactionLabel,
  type TransactionCode,
  isSupportedTransaction,
} from "@/lib/transactions";

export function TransactionSelect({
  value,
  onChange,
  className,
}: {
  value: TransactionCode;
  onChange: (code: TransactionCode) => void;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <Label htmlFor="transaction-select" className="text-xs text-muted-foreground">
        Transaction type
      </Label>
      <Select
        value={value}
        onValueChange={(v) => onChange(v as TransactionCode)}
      >
        <SelectTrigger id="transaction-select" className="w-full">
          <SelectValue>
            {(v) =>
              typeof v === "string" && isSupportedTransaction(v)
                ? transactionLabel(v)
                : ""
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {SUPPORTED_TRANSACTIONS.map((code) => (
            <SelectItem key={code} value={code}>
              {transactionLabel(code)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
