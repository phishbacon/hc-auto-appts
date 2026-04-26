"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { useSnapshot } from "@/lib/useSnapshot";
import { useUserLocation, useRadius, useTransaction } from "@/lib/userPrefs";
import { branchesForDate } from "@/lib/availability";
import { eligibleBranchIds, transactionLabel } from "@/lib/transactions";
import { ArrowLeft, MapPin } from "lucide-react";

export default function DatePage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = use(params);
  const snapshotState = useSnapshot();
  const { location } = useUserLocation();
  const { radius } = useRadius();
  const { transaction } = useTransaction();
  const router = useRouter();

  const eligible = useMemo(
    () => new Set(eligibleBranchIds(transaction)),
    [transaction],
  );

  const branches = useMemo(() => {
    if (snapshotState.status !== "ready") return null;
    return branchesForDate(
      snapshotState.snapshot,
      date,
      location,
      radius,
      eligible,
    );
  }, [snapshotState, date, location, radius, eligible]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-4 sm:p-8">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 w-fit"
            onClick={() => router.push("/")}
          >
            <ArrowLeft className="size-4" /> All dates
          </Button>
          <h1 className="text-2xl font-semibold sm:text-3xl">
            {formatDateLong(date)}
          </h1>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium">{transactionLabel(transaction)}</span>
            {" "}— branches with available appointments
            {location ? ` within ${radius} mi of you` : ""}.
          </p>
        </div>
        <ThemeToggle />
      </header>

      {snapshotState.status === "loading" ? (
        <Skeleton className="h-72 w-full" />
      ) : snapshotState.status === "error" ? (
        <p className="text-sm text-destructive">{snapshotState.error}</p>
      ) : !branches || branches.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">
            No branches with availability on this date
            {location ? " within your radius" : ""}.
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {branches.map(({ branch, slots, distanceMi }) => (
            <Link
              key={branch.id}
              href={`/date/${date}/${branch.id}`}
              className="group"
            >
              <Card className="transition-colors group-hover:border-primary">
                <CardHeader className="flex flex-row items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-lg">{branch.name}</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {branch.address}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge>{slots.length} open</Badge>
                    {distanceMi !== null ? (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="size-3" />
                        {distanceMi.toFixed(1)} mi
                      </span>
                    ) : null}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1.5">
                    {slots.slice(0, 6).map((s) => (
                      <Badge key={s.value} variant="outline">
                        {s.time}
                      </Badge>
                    ))}
                    {slots.length > 6 ? (
                      <Badge variant="outline">+{slots.length - 6} more</Badge>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function formatDateLong(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
