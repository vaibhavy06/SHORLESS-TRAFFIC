"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Bell,
  Check,
  ClipboardList,
  MapPin,
  Mic,
  Plus,
  Shield,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { apiFetch, CATEGORY_LABELS, STATUS_BADGE_CLASSES, STATUS_LABELS } from "@/lib/api";
import { LoadingState } from "@/components/LoadingState";
import { EmptyState } from "@/components/EmptyState";

interface ComplaintRow {
  id: string;
  reference_id: string;
  category: string;
  title: string;
  status: string;
  locality: string;
  estimated_db_a?: number | null;
  created_at: string;
}

interface NotifRow {
  id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function CitizenHomePage() {
  const { user, loading } = useAuth();
  const [complaints, setComplaints] = useState<ComplaintRow[]>([]);
  const [notifs, setNotifs] = useState<NotifRow[]>([]);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ items: ComplaintRow[] }>("/complaints?page_size=5")
      .then((res) => setComplaints(res.items))
      .catch(() => {});
    apiFetch<NotifRow[]>("/notifications")
      .then(setNotifs)
      .catch(() => {});
  }, [user]);

  const markRead = async (id: string) => {
    await apiFetch(`/notifications/${id}/read`, { method: "PATCH" });
    setNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  if (loading) {
    return <LoadingState message="Loading dashboard..." />;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Citizen Workspace</h1>
        <p className="mt-3 text-ink-muted">
          Sign in to access your noise measurements, submit geotagged complaints, and track real-time status updates.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/login" className="btn-primary">Sign in</Link>
          <Link href="/register" className="btn-secondary">Create account</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
            <MapPin className="h-3.5 w-3.5 text-lime-electric" />
            {user.city}, Uttar Pradesh
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">
            Hello, {user.full_name.split(" ")[0]}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/app/monitor" className="btn-secondary">
            <Mic className="h-4 w-4 text-cyan-soft" /> Measure Noise
          </Link>
          <Link href="/app/report" className="btn-primary">
            <Plus className="h-4 w-4" /> Report Disturbance
          </Link>
        </div>
      </div>

      {/* Quick Nav Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Link href="/app/monitor" className="glass-panel rounded-2xl p-5 hover:border-lime-electric/40 transition">
          <Activity className="h-5 w-5 text-lime-electric" />
          <div className="mt-3 font-semibold text-ink">Noise Monitor</div>
          <div className="mt-1 text-xs text-ink-dim">Real-time ambient estimator</div>
        </Link>
        <Link href="/app/report" className="glass-panel rounded-2xl p-5 hover:border-lime-electric/40 transition">
          <Plus className="h-5 w-5 text-cyan-soft" />
          <div className="mt-3 font-semibold text-ink">New Report</div>
          <div className="mt-1 text-xs text-ink-dim">5-step wizard with evidence</div>
        </Link>
        <Link href="/app/complaints" className="glass-panel rounded-2xl p-5 hover:border-lime-electric/40 transition">
          <ClipboardList className="h-5 w-5 text-lime-electric" />
          <div className="mt-3 font-semibold text-ink">Track Complaints</div>
          <div className="mt-1 text-xs text-ink-dim">{complaints.length} recent records</div>
        </Link>
        <Link href="/explore" className="glass-panel rounded-2xl p-5 hover:border-lime-electric/40 transition">
          <MapPin className="h-5 w-5 text-cyan-soft" />
          <div className="mt-3 font-semibold text-ink">Noise Hotspots</div>
          <div className="mt-1 text-xs text-ink-dim">Aggregated city map</div>
        </Link>
        <Link href="/kanpur-help" className="glass-panel rounded-2xl p-5 hover:border-lime-electric/40 transition">
          <Shield className="h-5 w-5 text-lime-electric" />
          <div className="mt-3 font-semibold text-ink">Kanpur Help</div>
          <div className="mt-1 text-xs text-ink-dim">Official contacts & resources</div>
        </Link>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">Recent Complaints</h2>
            <Link href="/app/complaints" className="text-xs text-lime-electric hover:underline">
              View all →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {complaints.length === 0 ? (
              <div className="py-8 text-center text-sm text-ink-dim">
                You haven&apos;t submitted any reports yet.
                <Link href="/app/report" className="ml-2 text-lime-electric hover:underline">
                  Create your first report →
                </Link>
              </div>
            ) : (
              complaints.map((c) => (
                <Link
                  key={c.id}
                  href={`/app/complaints`}
                  className="block rounded-xl border border-white/[0.06] bg-navy/60 p-4 transition hover:border-white/20"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs text-cyan-soft">{c.reference_id}</span>
                    <span className={`badge ${STATUS_BADGE_CLASSES[c.status] || "border-white/15"}`}>
                      {STATUS_LABELS[c.status] || c.status}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-medium text-ink">{c.title}</div>
                  <div className="mt-1 text-xs text-ink-dim">
                    {CATEGORY_LABELS[c.category] || c.category} · {c.locality}
                    {c.estimated_db_a ? ` · ~${c.estimated_db_a} dB(A)` : ""}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 lg:col-span-5">
          <div className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
            <Bell className="h-4 w-4 text-lime-electric" />
            Notifications
          </div>
          <div className="mt-4 space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {notifs.length === 0 ? (
              <div className="py-8 text-center text-xs text-ink-dim">
                No notifications yet. You'll see updates here when your reports change status.
              </div>
            ) : (
              notifs.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-xl border p-3.5 text-xs ${
                    n.is_read
                      ? "border-white/[0.05] bg-navy/40 text-ink-dim"
                      : "border-lime-electric/25 bg-lime-electric/5 text-ink-muted"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-ink">{n.title}</div>
                    {!n.is_read && (
                      <button
                        onClick={() => markRead(n.id)}
                        title="Mark as read"
                        className="text-lime-electric hover:text-lime-soft"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
