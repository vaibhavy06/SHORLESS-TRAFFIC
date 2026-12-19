"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { apiFetch, CATEGORY_LABELS, STATUS_BADGE_CLASSES, STATUS_LABELS } from "@/lib/api";

interface AdminComplaintRow {
  id: string;
  reference_id: string;
  category: string;
  title: string;
  status: string;
  locality: string;
  estimated_db_a?: number | null;
  created_at: string;
}

export default function AdminComplaintsPage() {
  const [rows, setRows] = useState<AdminComplaintRow[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    const p = new URLSearchParams();
    if (search.trim()) p.set("search", search.trim());
    if (statusFilter) p.set("status", statusFilter);
    apiFetch<{ items: AdminComplaintRow[] }>(`/admin/complaints?${p.toString()}`)
      .then((res) => setRows(res.items))
      .catch(() => {});
  }, [search, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Complaints Queue</h1>
          <p className="text-sm text-ink-muted">Search by reference ID, locality, or status.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-ink-dim" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SHL-..."
              className="input-field !pl-9 !py-2 text-xs w-48"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field !w-auto !py-2 text-xs"
          >
            <option value="" className="bg-navy">All statuses</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k} className="bg-navy">{v}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="glass-panel overflow-x-auto rounded-2xl">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/[0.06] text-ink-dim uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Title & Locality</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Est. dB(A)</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-white/[0.03] transition">
                <td className="px-4 py-3 font-mono text-cyan-soft whitespace-nowrap">
                  <Link href={`/admin/complaints/${r.id}`} className="hover:underline">
                    {r.reference_id}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/complaints/${r.id}`} className="font-medium text-ink hover:text-lime-electric">
                    {r.title}
                  </Link>
                  <div className="text-ink-dim">{r.locality}</div>
                </td>
                <td className="px-4 py-3 text-ink-muted whitespace-nowrap">
                  {CATEGORY_LABELS[r.category] || r.category}
                </td>
                <td className="px-4 py-3 font-mono text-ink whitespace-nowrap">
                  {r.estimated_db_a ? `${r.estimated_db_a}` : "—"}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`badge ${STATUS_BADGE_CLASSES[r.status] || ""}`}>
                    {STATUS_LABELS[r.status] || r.status}
                  </span>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink-dim">
                  No complaints match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
