"use client";

import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  MAX_RADIUS_MI,
  MIN_RADIUS_MI,
  useRadius,
} from "@/lib/userPrefs";

export function RadiusControl({ disabled = false }: { disabled?: boolean }) {
  const { radius, setRadius, hydrated } = useRadius();
  if (!hydrated) return <div className="h-12" aria-hidden />;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm">Search radius</Label>
        <div className="flex items-center gap-1.5">
          <Input
            type="number"
            min={MIN_RADIUS_MI}
            max={MAX_RADIUS_MI}
            value={radius}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isFinite(n)) setRadius(n);
            }}
            disabled={disabled}
            className="h-8 w-16 text-right"
          />
          <span className="text-sm text-muted-foreground">mi</span>
        </div>
      </div>
      <Slider
        min={MIN_RADIUS_MI}
        max={MAX_RADIUS_MI}
        value={[radius]}
        disabled={disabled}
        onValueChange={(v) => {
          const n = Array.isArray(v) ? v[0] : v;
          if (typeof n === "number") setRadius(n);
        }}
      />
    </div>
  );
}
