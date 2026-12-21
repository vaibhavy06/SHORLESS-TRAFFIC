"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, ExternalLink, MessageSquarePlus, Search, Filter, X } from "lucide-react";
import { API_URL, apiFetch, CATEGORY_LABELS, STATUS_BADGE_CLASSES, STATUS_LABELS } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { LoadingState } from "@/components/LoadingState";
import { EmptyState } from "@/components/EmptyState";

interface ComplaintDetail {
  id: string;
  reference_id: string;
  category: string;
  title: string;
  description: string;
  status: string;
  locality: string;
  estimated_db_a?: number | null;
  is_demo_data: boolean;
  created_at: string;
  evidence: { id: string; original_filename: string; file_type: string; signed_url?: string }[];
  status_history: { id: string; new_status: string; note?: string; changed_by_role?: string; created_at: string }[];
}

export default function ComplaintsTrackingPage() {
  const { user, loading } = useAuth();
  const [items, setItems] = useState<ComplaintDetail[]>([]);
  const [selected, setSelected] = useState<ComplaintDetail | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const load = () => {
    if (!user) return;
    apiFetch<{ items: ComplaintDetail[] }>("/complaints?page_size=50")
      .then((res) => {
        setItems(res.items);
        if (res.items.length > 0 && !selected) setSelected(res.items[0]);
      })
      .catch(() => {});
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      searchTerm === "" ||
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.reference_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.locality.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setCategoryFilter("all");
  };

  useEffect(() => {
    load();
  }, [user]);

  const handleFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || note.trim().length < 4) return;
    setBusy(true);
    try {
      const updated = await apiFetch<ComplaintDetail>(`/complaints/${selected.id}/follow-ups`, {
        method: "POST",
        body: JSON.stringify({ note }),
      });
      setSelected(updated);
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      setNote("");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingState message="Loading your complaints..." />;
  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Track Your Complaints</h1>
        <p className="mt-2 text-sm text-ink-muted">Sign in to view your complaint history and status timelines.</p>
        <Link href="/login" className="btn-primary mt-6">Sign in</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">My Complaints</h1>
          <p className="mt-1 text-sm text-ink-muted">Real database-backed status histories and follow-ups.</p>
        </div>
        <Link href="/app/report" className="btn-primary !py-2 text-xs">New report</Link>
      </div>

      {/* Search and Filters */}
      <div className="mt-6 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-dim" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by title, ID, or locality..."
            className="input-field pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-ink-dim" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field !py-2 !px-3 text-xs"
            >
              <option value="all">All Statuses</option>
              {Object.entries(STATUS_LABELS).map(([key, label]) => (
                <option key={key} value={key} className="bg-navy">
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input-field !py-2 !px-3 text-xs"
            >
              <option value="all">All Categories</option>
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <option key={key} value={key} className="bg-navy">
                  {label}
                </option>
              ))}
            </select>
          </div>
          {(searchTerm || statusFilter !== "all" || categoryFilter !== "all") && (
            <button
              onClick={clearFilters}
              className="btn-secondary !py-2 !px-3 text-xs"
            >
              <X className="h-3.5 w-3.5" /> Clear filters
            </button>
          )}
        </div>
        <p className="text-xs text-ink-dim">
          Showing {filteredItems.length} of {items.length} complaints
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {filteredItems.length === 0 ? (
            <EmptyState
              icon="file"
              title={items.length === 0 ? "No complaints yet" : "No matching complaints"}
              description={items.length === 0 ? "You haven't submitted any reports yet." : "Try adjusting your search or filters."}
              actionLabel="Create new report"
              actionHref="/app/report"
            />
          ) : (
            filteredItems.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelected(c)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  selected?.id === c.id
                    ? "border-lime-electric bg-lime-electric/5"
                    : "border-white/10 bg-navy-surface/70 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-cyan-soft">{c.reference_id}</span>
                  <span className={`badge ${STATUS_BADGE_CLASSES[c.status] || "border-white/15"}`}>
                    {STATUS_LABELS[c.status] || c.status}
                  </span>
                </div>
                <div className="mt-1.5 text-sm font-semibold text-ink">{c.title}</div>
                <div className="mt-1 text-xs text-ink-dim">
                  {CATEGORY_LABELS[c.category]} · {c.locality}
                  {c.is_demo_data ? " · Demo" : ""}
                </div>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7">
          {selected ? (
            <div className="glass-panel rounded-3xl p-6 space-y-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-cyan-soft">{selected.reference_id}</span>
                  <span className={`badge ${STATUS_BADGE_CLASSES[selected.status] || ""}`}>
                    {STATUS_LABELS[selected.status] || selected.status}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold text-ink">{selected.title}</h2>
                <p className="mt-2 text-sm text-ink-muted">{selected.description}</p>
              </div>

              {selected.evidence.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-dim">Supporting Evidence</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selected.evidence.map((ev) => (
                      <a
                        key={ev.id}
                        href={`${API_URL.replace("/api/v1", "")}${ev.signed_url}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-cyan-soft/30 bg-cyan-soft/10 px-3 py-1 text-xs text-cyan-soft hover:bg-cyan-soft/20"
                      >
                        {ev.original_filename}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-dim">
                  <Clock className="h-3.5 w-3.5" /> Status Timeline
                </h3>
                <div className="mt-3 space-y-3 border-l border-white/10 pl-4">
                  {selected.status_history.map((h) => (
                    <div key={h.id} className="relative">
                      <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-lime-electric" />
                      <div className="text-xs font-semibold text-ink">
                        {STATUS_LABELS[h.new_status] || h.new_status}
                        <span className="ml-2 font-normal text-ink-dim">
                          {new Date(h.created_at).toLocaleString()}
                        </span>
                      </div>
                      {h.note && <p className="mt-0.5 text-xs text-ink-muted">{h.note}</p>}
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={handleFollowUp} className="border-t border-white/[0.06] pt-4 space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <MessageSquarePlus className="h-3.5 w-3.5 text-lime-electric" /> Add follow-up note
                </label>
                <div className="flex gap-2">
                  <input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Provide an update or additional context..."
                    className="input-field flex-1"
                  />
                  <button type="submit" disabled={busy} className="btn-secondary !py-2 text-xs">
                    {busy ? "Saving..." : "Post"}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="glass-panel rounded-3xl p-10 text-center text-sm text-ink-dim">
              Select a complaint to inspect its timeline.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
