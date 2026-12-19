"use client";

import React, { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { apiFetch } from "@/lib/api";

interface AnalyticsData {
  localities: { locality: string; count: number }[];
  hourly_distribution: { hour: string; count: number }[];
  total_analyzed: number;
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    apiFetch<AnalyticsData>("/admin/analytics").then(setData).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Acoustic & Temporal Analytics</h1>
        <p className="text-sm text-ink-muted">
          {data ? `Analyzing ${data.total_analyzed} persisted complaint records.` : "Loading analytics..."}
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-6">
        <h2 className="font-display text-base font-semibold text-ink">Hourly Disturbance Pattern</h2>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.hourly_distribution || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
              <XAxis dataKey="hour" stroke="#64748B" fontSize={10} interval={2} />
              <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1F2A44", borderRadius: 10 }} />
              <Bar dataKey="count" fill="#75D7E8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-6">
        <h2 className="font-display text-base font-semibold text-ink">Top Localities</h2>
        <div className="mt-4 space-y-2">
          {(data?.localities || []).map((l) => (
            <div key={l.locality} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-navy/60 px-4 py-2 text-xs">
              <span className="text-ink">{l.locality}</span>
              <span className="font-mono font-semibold text-lime-electric">{l.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
