"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Clock, ExternalLink } from "lucide-react";
import { API_URL, apiFetch, CATEGORY_LABELS, STATUS_BADGE_CLASSES, STATUS_LABELS } from "@/lib/api";

interface Detail {
  id: string;
  reference_id: string;
  category: string;
  title: string;
  description: string;
  status: string;
  locality: string;
  ward?: string | null;
  estimated_db_a?: number | null;
  assigned_to_name?: string | null;
  evidence: { id: string; original_filename: string; signed_url?: string }[];
  status_history: { id: string; new_status: string; note?: string; changed_by_role?: string; created_at: string }[];
}

export default function AdminComplaintDetailPage() {
  const params = useParams<{ id: string }>();
  const [item, setItem] = useState<Detail | null>(null);
  const [newStatus, setNewStatus] = useState("UNDER_REVIEW");
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!params?.id) return;
    apiFetch<Detail>(`/complaints/${params.id}`)
      .then((d) => {
        setItem(d);
        setNewStatus(d.status);
      })
      .catch(() => {});
  }, [params?.id]);

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;
    setFeedback(null);
    const updated = await apiFetch<Detail>(`/admin/complaints/${item.id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: newStatus, note: note || undefined }),
    });
    setItem(updated);
    setNote("");
    setFeedback("Status updated and citizen notified.");
  };

  if (!item) return <div className="py-12 text-sm text-ink-muted">Loading complaint record...</div>;

  return (
    <div className="space-y-6">
      <Link href="/admin/complaints" className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to queue
      </Link>

      <div className="glass-panel rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-sm text-cyan-soft">{item.reference_id}</span>
          <span className={`badge ${STATUS_BADGE_CLASSES[item.status] || ""}`}>
            {STATUS_LABELS[item.status] || item.status}
          </span>
        </div>
        <h1 className="font-display text-2xl font-bold text-ink">{item.title}</h1>
        <p className="text-sm text-ink-muted">{item.description}</p>
        <div className="flex flex-wrap gap-4 text-xs text-ink-dim">
          <span>Category: <strong className="text-ink">{CATEGORY_LABELS[item.category]}</strong></span>
          <span>Area: <strong className="text-ink">{item.locality} {item.ward ? `(${item.ward})` : ""}</strong></span>
          {item.estimated_db_a && <span>Est.: <strong className="text-lime-electric">{item.estimated_db_a} dB(A)</strong></span>}
        </div>

        {item.evidence.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {item.evidence.map((ev) => (
              <a
                key={ev.id}
                href={`${API_URL.replace("/api/v1", "")}${ev.signed_url}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-cyan-soft/30 bg-cyan-soft/10 px-3 py-1 text-xs text-cyan-soft"
              >
                {ev.original_filename} <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleStatusUpdate} className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-ink">Update Status</h2>
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className="input-field"
          >
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k} className="bg-navy">{v}</option>
            ))}
          </select>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Record an update remark visible to the citizen..."
            className="input-field"
          />
          {feedback && <p className="text-xs text-lime-electric">{feedback}</p>}
          <button type="submit" className="btn-primary w-full text-xs">
            Save Status Transition
          </button>
        </form>

        <div className="glass-panel rounded-2xl p-6">
          <h2 className="flex items-center gap-1.5 font-display text-base font-semibold text-ink">
            <Clock className="h-4 w-4 text-cyan-soft" /> Audit Timeline
          </h2>
          <div className="mt-4 space-y-3 border-l border-white/10 pl-4">
            {item.status_history.map((h) => (
              <div key={h.id} className="relative text-xs">
                <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-lime-electric" />
                <div className="font-semibold text-ink">
                  {STATUS_LABELS[h.new_status] || h.new_status}
                  <span className="ml-2 font-normal text-ink-dim">{h.changed_by_role}</span>
                </div>
                {h.note && <p className="mt-0.5 text-ink-muted">{h.note}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
