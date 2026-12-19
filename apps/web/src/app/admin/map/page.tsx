"use client";

import React, { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { NoiseMap, type MapComplaint, type MapHotspot } from "@/components/NoiseMap";

export default function AdminMapPage() {
  const [hotspots, setHotspots] = useState<MapHotspot[]>([]);
  const [complaints, setComplaints] = useState<MapComplaint[]>([]);

  useEffect(() => {
    apiFetch<MapHotspot[]>("/map/hotspots").then(setHotspots).catch(() => {});
    apiFetch<MapComplaint[]>("/map/complaints").then(setComplaints).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Hotspot Intelligence Map</h1>
        <p className="text-sm text-ink-muted">Aggregated density across Kanpur wards.</p>
      </div>
      <NoiseMap hotspots={hotspots} complaints={complaints} heightClass="h-[520px]" />
    </div>
  );
}
