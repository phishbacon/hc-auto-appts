"use client";

import { Button } from "@/components/ui/button";
import { useUserLocation } from "@/lib/userPrefs";
import { MapPin, MapPinOff, Loader2 } from "lucide-react";

export function LocationPrompt() {
  const { location, hydrated, error, requesting, request, clear } =
    useUserLocation();

  if (!hydrated) {
    return <div className="h-9" aria-hidden />;
  }

  if (location) {
    return (
      <div className="flex items-center gap-2 text-sm">
        <MapPin className="size-4 text-primary" />
        <span className="text-muted-foreground">
          Using your location ({location.lat.toFixed(3)}, {location.lng.toFixed(3)})
        </span>
        <Button variant="ghost" size="sm" onClick={clear}>
          <MapPinOff className="size-4" />
          Clear
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <Button onClick={request} disabled={requesting} size="sm" variant="outline">
        {requesting ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <MapPin className="size-4" />
        )}
        Use my location
      </Button>
      {error ? (
        <span className="text-xs text-destructive">{error}</span>
      ) : (
        <span className="text-xs text-muted-foreground">
          Optional — sorts branches by distance.
        </span>
      )}
    </div>
  );
}
