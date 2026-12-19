"use client";

import React, { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ThumbsUp } from "lucide-react";
import { apiFetch, CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

interface SummaryData {
  city: string;
  total_reports: number;
  resolved_reports: number;
  recurring_hotspots: number;
  active_clusters: number;
  avg_estimated_db_a: number;
  category_distribution: Record<string, number>;
  top_localities: Record<string, number>;
  includes_demo_data: boolean;
  initiatives: {
    id: string;
    title: string;
    category: string;
    locality: string;
    summary: string;
    supporters_count: number;
  }[];
}

export default function ImpactPage() {
  const { user } = useAuth();
  const [data, setData] = useState<SummaryData | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => {
    apiFetch<SummaryData>("/community/summary").then(setData).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleSupport = async (id: string) => {
    if (!user) {
      setMsg("Please sign in to support a community initiative.");
      return;
    }
    try {
      await apiFetch(`/community/reports/${id}/support`, { method: "POST" });
      setMsg("Thank you for supporting this neighbourhood initiative.");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not record support.");
    }
  };

  const catChart = data
    ? Object.entries(data.category_distribution).map(([k, v]) => ({
        name: CATEGORY_LABELS[k] || k,
        value: v,
        color: CATEGORY_COLORS[k] || "#94A3B8",
      }))
    : [];

  const locChart = data
    ? Object.entries(data.top_localities).map(([name, count]) => ({ name, count }))
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <span className="badge border-lime-electric/30 bg-lime-electric/10 text-lime-electric">
        Public Impact Dashboard
      </span>
      <h1 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">
        Kanpur Urban Noise Snapshot
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-muted">
        Aggregated statistics computed live from the SHORLESS database.
        {data?.includes_demo_data ? " Includes clearly flagged fictional demo records." : ""}
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Reports", value: data?.total_reports ?? "—", accent: "text-ink" },
          { label: "Resolved Reports", value: data?.resolved_reports ?? "—", accent: "text-lime-electric" },
          { label: "Recurring Hotspots", value: data?.recurring_hotspots ?? "—", accent: "text-cyan-soft" },
          { label: "Avg Est. Level", value: data?.avg_estimated_db_a ? `${data.avg_estimated_db_a} dB(A)` : "—", accent: "text-amber-300" },
        ].map((kpi) => (
          <div key={kpi.label} className="glass-panel rounded-2xl p-5">
            <div className="text-xs text-ink-dim">{kpi.label}</div>
            <div className={`mt-2 font-display text-3xl font-bold tabular-nums ${kpi.accent}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-ink">Category Distribution</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={catChart} dataKey="value" nameKey="name" innerRadius={58} outerRadius={96} paddingAngle={3}>
                  {catChart.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#111827", border: "1px solid #1F2A44", borderRadius: 12, color: "#F8FAFC" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-ink-muted">
            {catChart.map((c) => (
              <span key={c.name} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                {c.name} ({c.value})
              </span>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-ink">Reports by Locality</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locChart} layout="vertical" margin={{ left: 16, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis type="number" stroke="#64748B" fontSize={12} allowDecimals={false} />
                <YAxis type="category" dataKey="name" stroke="#94A3B8" fontSize={11} width={105} />
                <Tooltip
                  contentStyle={{ background: "#111827", border: "1px solid #1F2A44", borderRadius: 12, color: "#F8FAFC" }}
                />
                <Bar dataKey="count" fill="#C6F36B" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="font-display text-2xl font-bold text-ink">Community Initiatives</h2>
        {msg && <p className="mt-2 text-xs text-lime-electric">{msg}</p>}
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {data?.initiatives.map((init) => (
            <div key={init.id} className="glass-panel rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <span className="badge border-white/10 bg-white/5 text-ink-muted">{init.locality}</span>
                <h3 className="mt-3 font-display text-base font-semibold text-ink">{init.title}</h3>
                <p className="mt-2 text-sm text-ink-muted">{init.summary}</p>
              </div>
              <button
                onClick={() => handleSupport(init.id)}
                className="btn-secondary mt-5 w-full !py-2 text-xs"
              >
                <ThumbsUp className="h-3.5 w-3.5 text-lime-electric" />
                Support ({init.supporters_count})
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
