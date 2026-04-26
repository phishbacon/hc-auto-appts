"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocationPrompt } from "@/components/LocationPrompt";
import { RadiusControl } from "@/components/RadiusControl";
import { TransactionSelect } from "@/components/TransactionSelect";
import { useSnapshot } from "@/lib/useSnapshot";
import { useUserLocation, useRadius, useTransaction } from "@/lib/userPrefs";
import {
  availableDatesWithinRadius,
  daysByDate,
} from "@/lib/availability";
import { eligibleBranchIds, transactionLabel } from "@/lib/transactions";
import { RefreshCw } from "lucide-react";

const BranchMap = dynamic(() => import("@/components/BranchMap"), {
  ssr: false,
  loading: () => <Skeleton className="h-[420px] w-full" />,
});

export default function HomePage() {
  const snapshotState = useSnapshot();
  const { location } = useUserLocation();
  const { radius } = useRadius();
  const { transaction, setTransaction } = useTransaction();
  const router = useRouter();
  const [month, setMonth] = useState<Date>(new Date());

  const eligible = useMemo(
    () => new Set(eligibleBranchIds(transaction)),
    [transaction],
  );

  const snapshot =
    snapshotState.status === "ready" ? snapshotState.snapshot : null;

  const availableDateSet = useMemo(() => {
    if (!snapshot) return new Set<string>();
    return availableDatesWithinRadius(snapshot, location, radius, eligible);
  }, [snapshot, location, radius, eligible]);

  const dayCounts = useMemo(() => {
    if (!snapshot) return new Map<string, number>();
    const grouped = daysByDate(snapshot, eligible);
    const counts = new Map<string, number>();
    for (const [date, list] of grouped) {
      if (!availableDateSet.has(date)) continue;
      counts.set(
        date,
        list.reduce((acc, d) => acc + d.slots.length, 0),
      );
    }
    return counts;
  }, [snapshot, availableDateSet, eligible]);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-4 sm:p-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold sm:text-3xl">
            Harris County Auto Appointments
          </h1>
          <p className="text-sm text-muted-foreground">
            Available slots for{" "}
            <span className="font-medium">
              {transactionLabel(transaction)}
            </span>{" "}
            across all 16 branches.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Your search</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3 sm:items-end">
          <TransactionSelect value={transaction} onChange={setTransaction} />
          <LocationPrompt />
          <RadiusControl disabled={!location} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Pick a date</CardTitle>
          <SnapshotMeta state={snapshotState} />
        </CardHeader>
        <CardContent>
          {snapshotState.status === "loading" ? (
            <Skeleton className="h-72 w-full" />
          ) : snapshotState.status === "error" ? (
            <ErrorPanel
              message={snapshotState.error}
              onRetry={snapshotState.refresh}
            />
          ) : (
            <div className="flex flex-col gap-4">
              <Calendar
                mode="single"
                month={month}
                onMonthChange={setMonth}
                disabled={(date) => !availableDateSet.has(toIso(date))}
                modifiers={{
                  available: (date) => availableDateSet.has(toIso(date)),
                }}
                modifiersClassNames={{
                  available: "font-semibold ring-1 ring-primary/40 rounded-md",
                }}
                onSelect={(date) => {
                  if (!date) return;
                  const iso = toIso(date);
                  if (availableDateSet.has(iso)) {
                    router.push(`/date/${iso}`);
                  }
                }}
                startMonth={new Date()}
                className="mx-auto"
              />
              <Legend
                totalDays={availableDateSet.size}
                totalBranches={
                  snapshot
                    ? new Set(snapshot.days.map((d) => d.branchId)).size
                    : 0
                }
                totalSlots={[...dayCounts.values()].reduce((a, b) => a + b, 0)}
                radiusActive={!!location}
              />
              {availableDateSet.size === 0 && snapshot ? (
                <p className="text-sm text-muted-foreground">
                  No available appointments
                  {location ? " within your radius" : ""}.
                  {location ? " Try increasing the radius." : ""}
                </p>
              ) : null}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Branch map</CardTitle>
        </CardHeader>
        <CardContent>
          <BranchMap
            snapshot={snapshot}
            user={location}
            radiusMi={radius}
            eligibleBranchIds={eligible}
          />
          <p className="mt-2 text-xs text-muted-foreground">
            Hover a pin for branch availability. Numbers show total open slots.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function SnapshotMeta({ state }: { state: ReturnType<typeof useSnapshot> }) {
  if (state.status !== "ready") return null;
  const ts = new Date(state.snapshot.generatedAt);
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <span>Updated {timeAgo(ts)}</span>
      <Button
        variant="ghost"
        size="sm"
        onClick={state.refresh}
        className="h-7 px-2"
      >
        <RefreshCw className="size-3" />
      </Button>
    </div>
  );
}

function ErrorPanel({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const isMissing = /no snapshot|503/i.test(message);
  return (
    <div className="flex flex-col items-start gap-3 rounded-md border border-dashed p-6">
      <p className="text-sm">
        {isMissing
          ? "No availability snapshot yet. Trigger a refresh to populate data."
          : `Failed to load: ${message}`}
      </p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="size-4" /> Retry
        </Button>
        {isMissing ? (
          <Link
            className="text-sm underline underline-offset-4"
            href="/api/cron/refresh"
            target="_blank"
          >
            Run refresh →
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function Legend({
  totalDays,
  totalBranches,
  totalSlots,
  radiusActive,
}: {
  totalDays: number;
  totalBranches: number;
  totalSlots: number;
  radiusActive: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      <Badge variant="secondary">{totalDays} days</Badge>
      <Badge variant="secondary">{totalBranches} branches</Badge>
      <Badge variant="secondary">{totalSlots} slots</Badge>
      {radiusActive ? <span>(within your radius)</span> : null}
    </div>
  );
}

function toIso(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function timeAgo(d: Date): string {
  const ms = Date.now() - d.getTime();
  const m = Math.round(ms / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  return d.toLocaleString();
}
