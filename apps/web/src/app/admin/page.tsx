"use client";

import React, { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiFetch, CATEGORY_LABELS } from "@/lib/api";

interface DashboardMetrics {
  total_complaints: number;
  pending_complaints: number;
  under_review: number;
  resolved_complaints: number;
  recurring_hotspots: number;
  incident_clusters: number;
  category_distribution: { name: string; value: number }[];
  weekly_trends: { date: string; count: number }[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<DashboardMetrics | null>(null);

  useEffect(() => {
    apiFetch<DashboardMetrics>("/admin/dashboard").then(setData).catch(() => {});
  }, []);

  const kpis = [
    { label: "Total Complaints", value: data?.total_complaints ?? "—", color: "text-ink" },
    { label: "Pending Triage", value: data?.pending_complaints ?? "—", color: "text-amber-300" },
    { label: "Under Review", value: data?.under_review ?? "—", color: "text-cyan-soft" },
    { label: "Resolved / Actioned", value: data?.resolved_complaints ?? "—", color: "text-lime-electric" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Operational Overview</h1>
        <p className="text-sm text-ink-muted">Live metrics fetched directly from the SHORLESS backend.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="glass-panel rounded-2xl p-5">
            <div className="text-xs text-ink-dim">{k.label}</div>
            <div className={`mt-2 font-display text-3xl font-bold tabular-nums ${k.color}`}>
              {k.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-ink">7-Day Report Volume</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.weekly_trends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1F2A44", borderRadius: 10 }} />
                <Area type="monotone" dataKey="count" stroke="#C6F36B" fill="#C6F36B" fillOpacity={0.18} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-ink">By Category</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={(data?.category_distribution || []).map((d) => ({
                  name: (CATEGORY_LABELS[d.name] || d.name).split(" ")[0],
                  value: d.value,
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1F2A44", borderRadius: 10 }} />
                <Bar dataKey="value" fill="#75D7E8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
