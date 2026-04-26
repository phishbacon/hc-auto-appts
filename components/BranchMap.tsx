"use client";

import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { BRANCHES } from "@/lib/branches";
import type { AvailabilitySnapshot } from "@/lib/types";
import type { LatLng } from "@/lib/geo";
import { haversineMiles } from "@/lib/geo";

// Houston-ish default center.
const DEFAULT_CENTER: [number, number] = [29.76, -95.36];
const DEFAULT_ZOOM = 9;

// Use small SVG-based DivIcons keyed by availability state to avoid loading
// Leaflet's default PNG markers (which break in bundlers without configuration).
function pinIcon(color: string, label: string) {
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42">
  <path d="M16 0C7.16 0 0 7.16 0 16c0 11 16 26 16 26s16-15 16-26C32 7.16 24.84 0 16 0z" fill="${color}" stroke="white" stroke-width="2"/>
  <circle cx="16" cy="16" r="9" fill="white"/>
  <text x="16" y="20" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="600" fill="${color}">${label}</text>
</svg>`.trim();
  return L.divIcon({
    html: svg,
    className: "branch-pin",
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -36],
  });
}

function userIcon() {
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22">
  <circle cx="11" cy="11" r="9" fill="#2563eb" fill-opacity="0.35" stroke="#2563eb" stroke-width="2"/>
  <circle cx="11" cy="11" r="3.5" fill="#2563eb"/>
</svg>`.trim();
  return L.divIcon({
    html: svg,
    className: "user-pin",
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

type Stats = {
  daysWithAvailability: number;
  totalSlots: number;
  earliestIso: string | null;
};

function buildStats(snapshot: AvailabilitySnapshot | null) {
  const map = new Map<string, Stats>();
  for (const b of BRANCHES) {
    map.set(b.id, { daysWithAvailability: 0, totalSlots: 0, earliestIso: null });
  }
  if (!snapshot) return map;
  for (const day of snapshot.days) {
    const s = map.get(day.branchId);
    if (!s) continue;
    s.daysWithAvailability += 1;
    s.totalSlots += day.slots.length;
    if (!s.earliestIso || day.date < s.earliestIso) s.earliestIso = day.date;
  }
  return map;
}

function FitToBounds({
  user,
  radiusMi,
}: {
  user: LatLng | null;
  radiusMi: number;
}) {
  const map = useMap();
  useEffect(() => {
    const bounds = L.latLngBounds(BRANCHES.map((b) => [b.lat, b.lng] as [number, number]));
    if (user) {
      bounds.extend([user.lat, user.lng]);
      // Roughly extend by radius (1 deg lat ≈ 69 mi).
      const dLat = radiusMi / 69;
      const dLng = radiusMi / (69 * Math.cos((user.lat * Math.PI) / 180));
      bounds.extend([user.lat + dLat, user.lng + dLng]);
      bounds.extend([user.lat - dLat, user.lng - dLng]);
    }
    map.fitBounds(bounds, { padding: [32, 32] });
  }, [map, user, radiusMi]);
  return null;
}

export default function BranchMap({
  snapshot,
  user,
  radiusMi,
  eligibleBranchIds,
}: {
  snapshot: AvailabilitySnapshot | null;
  user: LatLng | null;
  radiusMi: number;
  eligibleBranchIds?: ReadonlySet<string>;
}) {
  const stats = useMemo(() => buildStats(snapshot), [snapshot]);
  const userIconRef = useRef(userIcon());

  return (
    <div className="overflow-hidden rounded-md border h-[420px] w-full">
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitToBounds user={user} radiusMi={radiusMi} />

        {user ? (
          <>
            <Circle
              center={[user.lat, user.lng]}
              radius={radiusMi * 1609.344}
              pathOptions={{
                color: "#2563eb",
                weight: 1,
                fillColor: "#2563eb",
                fillOpacity: 0.08,
              }}
            />
            <Marker position={[user.lat, user.lng]} icon={userIconRef.current}>
              <Popup>You are here</Popup>
            </Marker>
          </>
        ) : null}

        {BRANCHES.map((b) => {
          const s = stats.get(b.id)!;
          const eligible = !eligibleBranchIds || eligibleBranchIds.has(b.id);
          const inRange = user
            ? haversineMiles(user, { lat: b.lat, lng: b.lng }) <= radiusMi
            : true;
          const hasAvail = eligible && s.totalSlots > 0;
          const dim = !eligible || (user && !inRange);
          const color = !hasAvail ? "#9ca3af" : dim ? "#9ca3af" : "#16a34a";
          const label = hasAvail ? String(Math.min(s.totalSlots, 99)) : "·";
          return (
            <Marker
              key={b.id}
              position={[b.lat, b.lng]}
              icon={pinIcon(color, label)}
              opacity={dim ? 0.6 : 1}
              eventHandlers={{
                mouseover: (e) => e.target.openPopup(),
                mouseout: (e) => e.target.closePopup(),
              }}
            >
              <Popup closeButton={false} autoPan={false}>
                <div className="text-sm leading-tight">
                  <div className="font-semibold">{b.name}</div>
                  <div className="text-muted-foreground text-xs">{b.address}</div>
                  <div className="mt-1.5">
                    {hasAvail ? (
                      <>
                        <span className="font-medium">{s.totalSlots}</span> slots over{" "}
                        <span className="font-medium">{s.daysWithAvailability}</span>{" "}
                        day{s.daysWithAvailability === 1 ? "" : "s"}
                        {s.earliestIso ? (
                          <>
                            <br />
                            Earliest: {formatShort(s.earliestIso)}
                          </>
                        ) : null}
                      </>
                    ) : (
                      <span className="text-muted-foreground">No availability</span>
                    )}
                    {user ? (
                      <>
                        <br />
                        {haversineMiles(user, {
                          lat: b.lat,
                          lng: b.lng,
                        }).toFixed(1)}{" "}
                        mi away
                        {!inRange ? " (outside radius)" : ""}
                      </>
                    ) : null}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

function formatShort(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}
