"use client";

import React, { useEffect, useState } from "react";
import { Filter, Layers, MapPin } from "lucide-react";
import { apiFetch, CATEGORY_LABELS } from "@/lib/api";
import { NoiseMap, type MapComplaint, type MapHotspot } from "@/components/NoiseMap";

interface ClusterItem {
  id: string;
  category: string;
  locality: string;
  report_count: number;
  summary: string;
}

export default function ExplorePage() {
  const [category, setCategory] = useState("");
  const [recurringOnly, setRecurringOnly] = useState(false);
  const [hotspots, setHotspots] = useState<MapHotspot[]>([]);
  const [complaints, setComplaints] = useState<MapComplaint[]>([]);
  const [clusters, setClusters] = useState<ClusterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setLoadError(null);
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    const hParams = new URLSearchParams(params);
    if (recurringOnly) hParams.set("recurring_only", "true");

    Promise.all([
      apiFetch<MapHotspot[]>(`/map/hotspots?${hParams.toString()}`),
      apiFetch<MapComplaint[]>(`/map/complaints?${params.toString()}`),
      apiFetch<ClusterItem[]>(`/map/clusters?min_reports=2`),
    ])
      .then(([h, c, cl]) => {
        setHotspots(h);
        setComplaints(c);
        setClusters(cl);
      })
      .catch((error: unknown) => {
        setHotspots([]);
        setComplaints([]);
        setClusters([]);
        setLoadError(
          error instanceof Error ? error.message : "Unable to load map data."
        );
      })
      .finally(() => setLoading(false));
  }, [category, recurringOnly]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="badge border-cyan-soft/30 bg-cyan-soft/10 text-cyan-soft">
            Public Intelligence Portal
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">
            Kanpur Noise Intelligence Map
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted">
            Privacy-preserving, spatially blurred (~300m grid) incident density and recurring
            acoustic hotspots. Exact complainant addresses are never exposed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-navy-surface px-3 py-1.5">
            <Filter className="h-3.5 w-3.5 text-ink-dim" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-transparent text-xs text-ink focus:outline-none"
            >
              <option value="" className="bg-navy">All categories</option>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k} className="bg-navy">
                  {v}
                </option>
              ))}
            </select>
          </div>
          <label className="flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-navy-surface px-3.5 py-1.5 text-xs text-ink-muted">
            <input
              type="checkbox"
              checked={recurringOnly}
              onChange={(e) => setRecurringOnly(e.target.checked)}
              className="accent-lime-electric"
            />
            Recurring only
          </label>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {loadError && (
          <div role="status" className="lg:col-span-12 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
            Live map data is unavailable. Make sure the SHORLESS API is running, then refresh.
          </div>
        )}
        <div className="lg:col-span-8">
          <NoiseMap hotspots={hotspots} complaints={complaints} heightClass="h-[520px]" />
        </div>

        <div className="space-y-4 lg:col-span-4">
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <MapPin className="h-4 w-4 text-lime-electric" />
              Top Aggregated Zones ({loading ? "…" : hotspots.length})
            </div>
            <div className="mt-4 max-h-60 space-y-2.5 overflow-y-auto pr-1">
              {hotspots.length === 0 && !loading && (
                <p className="text-xs text-ink-dim">No hotspots match the current filter.</p>
              )}
              {hotspots.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-navy/60 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-sm font-medium text-ink">{h.locality}</div>
                    <div className="text-[11px] text-ink-dim">
                      {CATEGORY_LABELS[h.dominant_category] || h.dominant_category}
                      {h.avg_db_a ? ` · ~${h.avg_db_a} dB(A)` : ""}
                    </div>
                  </div>
                  <span className="rounded-full bg-lime-electric/15 px-2.5 py-0.5 text-xs font-semibold text-lime-electric">
                    {h.report_count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Layers className="h-4 w-4 text-cyan-soft" />
              Collective Incident Clusters
            </div>
            <div className="mt-3 space-y-2.5">
              {clusters.length === 0 ? (
                <p className="text-xs text-ink-dim">No multi-report clusters active yet.</p>
              ) : (
                clusters.map((cl) => (
                  <div
                    key={cl.id}
                    className="rounded-xl border border-cyan-soft/20 bg-cyan-soft/5 p-3 text-xs text-ink-muted"
                  >
                    <div className="font-semibold text-ink">
                      {cl.locality} · {cl.report_count} reports
                    </div>
                    <p className="mt-1">{cl.summary}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
