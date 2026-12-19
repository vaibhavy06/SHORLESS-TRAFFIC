"use client";

import React, { useState } from "react";
import { Download } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function AdminReportsPage() {
  const [status, setStatus] = useState<string | null>(null);

  const exportCsv = async () => {
    setStatus("Generating CSV...");
    const res = await apiFetch<{ items: Record<string, unknown>[] }>("/admin/complaints?page_size=100");
    if (!res.items.length) {
      setStatus("No complaints to export.");
      return;
    }
    const headers = ["reference_id", "category", "status", "locality", "city", "estimated_db_a", "created_at"];
    const csv = [
      headers.join(","),
      ...res.items.map((r) => headers.map((h) => JSON.stringify(r[h] ?? "")).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "shorless-complaints-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    setStatus(`Exported ${res.items.length} records (blurred locations only).`);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Reports & Exports</h1>
        <p className="text-sm text-ink-muted">Generate privacy-safe aggregated CSV exports for civic review.</p>
      </div>
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <p className="text-sm text-ink-muted">
          Exports omit complainant email addresses, exact GPS coordinates, and raw audio links.
        </p>
        <button onClick={exportCsv} className="btn-primary text-xs">
          <Download className="h-4 w-4" /> Export Complaints CSV
        </button>
        {status && <p className="text-xs text-lime-electric">{status}</p>}
      </div>
    </div>
  );
}
