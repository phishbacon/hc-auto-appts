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
import { useTransaction } from "@/lib/userPrefs";
import { BRANCHES_BY_ID } from "@/lib/branches";
import { eligibleBranchIds, transactionLabel } from "@/lib/transactions";
import { ArrowLeft, ExternalLink, MapPin, Mail } from "lucide-react";

const HCTAX_BOOKING_URL =
  "https://www.hctax.net/Auto/Appointments/Appointment";

export default function BranchDatePage({
  params,
}: {
  params: Promise<{ date: string; branchId: string }>;
}) {
  const { date, branchId } = use(params);
  const snapshotState = useSnapshot();
  const { transaction } = useTransaction();
  const router = useRouter();
  const branch = BRANCHES_BY_ID[branchId];

  const branchEligible = useMemo(
    () => eligibleBranchIds(transaction).includes(branchId),
    [transaction, branchId],
  );

  const slots = useMemo(() => {
    if (snapshotState.status !== "ready") return null;
    const day = snapshotState.snapshot.days.find(
      (d) => d.branchId === branchId && d.date === date,
    );
    return day?.slots ?? [];
  }, [snapshotState, date, branchId]);

  if (!branch) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <p>Unknown branch.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-4 sm:p-8">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 w-fit"
            onClick={() => router.push(`/date/${date}`)}
          >
            <ArrowLeft className="size-4" /> Branches
          </Button>
          <h1 className="text-2xl font-semibold sm:text-3xl">{branch.name}</h1>
          <p className="text-sm text-muted-foreground">
            {formatDateLong(date)}
          </p>
        </div>
        <ThemeToggle />
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Branch info</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm">
          <p>{branch.address}</p>
          <div className="flex flex-wrap gap-3 text-muted-foreground">
            <Link
              href={branch.mapsLink}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 underline-offset-4 hover:underline"
            >
              <MapPin className="size-3.5" /> Open in Maps
            </Link>
            <a
              href={`mailto:${branch.email}`}
              className="flex items-center gap-1 underline-offset-4 hover:underline"
            >
              <Mail className="size-3.5" /> {branch.email}
            </a>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Available times</CardTitle>
          <Button
            size="sm"
            render={
              <a href={HCTAX_BOOKING_URL} target="_blank" rel="noreferrer" />
            }
          >
            Book on hctax.net <ExternalLink className="size-3.5" />
          </Button>
        </CardHeader>
        <CardContent>
          {snapshotState.status === "loading" ? (
            <Skeleton className="h-32 w-full" />
          ) : !slots || slots.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No available times for this branch on this date.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {slots.map((s) => (
                  <Badge
                    key={s.value}
                    variant="secondary"
                    className="justify-center py-2 text-sm"
                  >
                    {s.time}
                  </Badge>
                ))}
              </div>
              {!branchEligible ? (
                <p className="mt-4 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400">
                  Heads up: <span className="font-medium">{branch.name}</span>{" "}
                  isn&apos;t a valid branch for{" "}
                  <span className="font-medium">
                    {transactionLabel(transaction)}
                  </span>
                  . Pick a different transaction or branch.
                </p>
              ) : null}
              <p className="mt-4 text-xs text-muted-foreground">
                Booking is handled on hctax.net. Select{" "}
                <span className="font-medium">
                  {transactionLabel(transaction)}
                </span>{" "}
                → branch <span className="font-medium">{branch.name}</span> →
                date <span className="font-medium">{formatDateShort(date)}</span>
                . Availability may change between refreshes.
              </p>
            </>
          )}
        </CardContent>
      </Card>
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

function formatDateShort(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${m}/${d}/${y}`;
}
