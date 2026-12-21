"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Bell,
  CheckCircle2,
  Cpu,
  Layers,
  Lock,
  MapPin,
  Mic,
  ShieldCheck,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { NoiseMap, type MapComplaint, type MapHotspot } from "@/components/NoiseMap";
import { LiveNoiseMeter } from "@/components/LiveNoiseMeter";
import { LoadingState } from "@/components/LoadingState";
import { ModifiedVehicleIllustration } from "@/components/illustrations/ModifiedVehicleIllustration";
import { CarExhaustIllustration } from "@/components/illustrations/CarExhaustIllustration";
import { TruckNoiseIllustration } from "@/components/illustrations/TruckNoiseIllustration";
import { BusNoiseIllustration } from "@/components/illustrations/BusNoiseIllustration";
import { VehicleImage } from "@/components/ImageSwitcher";

interface CommunitySummary {
  total_reports: number;
  resolved_reports: number;
  recurring_hotspots: number;
  active_clusters: number;
  avg_estimated_db_a: number;
  includes_demo_data: boolean;
}

export default function HomePage() {
  const [hotspots, setHotspots] = useState<MapHotspot[]>([]);
  const [complaints, setComplaints] = useState<MapComplaint[]>([]);
  const [summary, setSummary] = useState<CommunitySummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.allSettled([
      apiFetch<MapHotspot[]>("/map/hotspots"),
      apiFetch<MapComplaint[]>("/map/complaints?limit=60"),
      apiFetch<CommunitySummary>("/community/summary"),
    ]).then(([h, c, s]) => {
      if (h.status === "fulfilled") setHotspots(h.value);
      if (c.status === "fulfilled") setComplaints(c.value);
      if (s.status === "fulfilled") setSummary(s.value);
      setLoading(false);
    });
  }, []);

  return (
    <div className="relative overflow-hidden">
      {/* Subtle hero radial glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(ellipse_at_top,rgba(198,243,107,0.10),rgba(117,215,232,0.05)_40%,transparent_72%)]" />

      {/* HERO */}
      <section className="bg-grid-navy relative border-b border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-1"
            >
              <span className="badge border-lime-electric/30 bg-lime-electric/10 text-lime-electric">
                Kanpur Pilot · Civic Acoustic Intelligence
              </span>
              <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl leading-[1.06]">
                Your city is speaking.{" "}
                <span className="text-lime-electric">It&apos;s time to listen.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base text-ink-muted sm:text-lg leading-relaxed">
                Measure noise. Document disturbances. Build evidence. Help create quieter
                neighbourhoods with transparent, privacy-first civic intelligence.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/app/report" className="btn-primary shadow-glow">
                  Report a disturbance
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/explore" className="btn-secondary">
                  Explore noise intelligence
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-6">
                <div>
                  <div className="font-display text-2xl font-bold tabular-nums text-ink">
                    {summary ? summary.total_reports : "—"}
                  </div>
                  <div className="text-xs text-ink-dim">Logged reports</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold tabular-nums text-lime-electric">
                    {summary ? summary.recurring_hotspots : "—"}
                  </div>
                  <div className="text-xs text-ink-dim">Recurring zones</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold tabular-nums text-cyan-soft">
                    {summary?.avg_estimated_db_a ? `${summary.avg_estimated_db_a}` : "—"}
                  </div>
                  <div className="text-xs text-ink-dim">Avg est. dB(A)</div>
                </div>
              </div>
              {summary?.includes_demo_data && (
                <p className="mt-2 text-[11px] text-amber-200/80">
                  Live database metrics include clearly labeled fictional Kanpur demo seed records.
                </p>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-1 relative"
            >
              {loading ? (
                <div className="glass-panel rounded-2xl h-[440px] flex items-center justify-center">
                  <LoadingState message="Loading map data..." size="lg" />
                </div>
              ) : (
                <NoiseMap hotspots={hotspots} complaints={complaints} heightClass="h-[440px]" />
              )}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="mt-4 sm:absolute sm:-bottom-6 sm:-left-6 sm:mt-0 sm:w-72"
              >
                <div className="glass-panel rounded-2xl p-4 shadow-glow-cyan">
                  <div className="flex items-center justify-between text-[11px] text-ink-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 text-lime-electric" />
                      Noise Monitoring
                    </span>
                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px]">
                      Standby
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="font-display text-xl font-bold text-ink">Ready to measure</span>
                    <Link href="/app/monitor" className="text-xs font-medium text-lime-electric hover:underline">
                      Open meter →
                    </Link>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-dim">
                    Microphone stays off until you explicitly start a measurement.
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* PROBLEM & WORKFLOW */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-soft">
              How SHORLESS Works
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              From fleeting disturbance to structured civic evidence
            </h2>
            <p className="mt-3 text-ink-muted">
              Urban noise often disappears before it can be documented. SHORLESS gives residents a
              rigorous, privacy-preserving workflow to measure, report, cluster, and track recurring
              disruptions.
            </p>
          </div>
          <div className="glass-panel rounded-2xl p-4">
            <ModifiedVehicleIllustration className="w-full h-auto" />
            <p className="mt-3 text-center text-xs text-ink-dim">
              Modified vehicle exhausts are a common source of noise pollution in urban areas
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Mic,
              title: "1. Measure locally",
              desc: "Estimate ambient dB(A) with configurable calibration offset. No background recording.",
            },
            {
              icon: MapPin,
              title: "2. Report securely",
              desc: "Tag the category, approximate area, and optional evidence with explicit consent.",
            },
            {
              icon: Layers,
              title: "3. Cluster patterns",
              desc: "Collective Reporting Engine groups nearby recurring incidents while keeping every case distinct.",
            },
            {
              icon: Bell,
              title: "4. Track progress",
              desc: "Receive real database-backed status updates and timelines from submission to resolution.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-panel rounded-2xl p-6 transition hover:border-lime-electric/30">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-electric/10 text-lime-electric">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* LIVE METER PREVIEW */}
      <section className="border-y border-white/[0.06] bg-navy-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="badge border-cyan-soft/30 bg-cyan-soft/10 text-cyan-soft">
                Real Web Audio API
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold text-ink sm:text-4xl">
                Honest ambient sound estimation right in your browser
              </h2>
              <p className="mt-4 text-ink-muted leading-relaxed">
                Zero fabricated counters. When inactive, the meter displays standby. When you grant
                microphone consent, it samples local RMS sound energy in real time and applies your
                calibration offset—without uploading raw audio.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-ink-muted">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-lime-electric shrink-0" />
                  Average & peak estimated dB(A) with session duration
                </li>
                <li className="flex items-center gap-2.5">
                  <Cpu className="h-4 w-4 text-cyan-soft shrink-0" />
                  Optional AI acoustic classification on uploaded WAV clips
                </li>
                <li className="flex items-center gap-2.5">
                  <Lock className="h-4 w-4 text-lime-electric shrink-0" />
                  Strict retention expiry & HMAC-signed evidence access
                </li>
              </ul>
            </div>
            <LiveNoiseMeter />
          </div>
        </div>
      </section>

      {/* TRUST & CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "Privacy by design",
              desc: "Exact residential coordinates are never shown publicly. Public maps snap every pin onto a ~300m blurred grid.",
            },
            {
              icon: Users,
              title: "Collective accountability",
              desc: "Multiple independent reports near the same neighborhood strengthen visibility without merging away individual histories.",
            },
            {
              icon: Cpu,
              title: "Transparent AI",
              desc: "Acoustic source indications include confidence scores, spectral metrics, and explicit uncertain-class fallbacks.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-panel rounded-2xl p-6">
              <Icon className="h-6 w-6 text-cyan-soft" />
              <h3 className="mt-4 font-display text-lg font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* Vehicle Illustrations */}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="glass-panel rounded-2xl p-4">
            <VehicleImage type="motorcycle" />
            <p className="mt-3 text-center text-xs text-ink-dim">
              Modified motorcycle exhausts
            </p>
          </div>
          <div className="glass-panel rounded-2xl p-4">
            <VehicleImage type="car" />
            <p className="mt-3 text-center text-xs text-ink-dim">
              Aftermarket car exhausts
            </p>
          </div>
          <div className="glass-panel rounded-2xl p-4">
            <VehicleImage type="truck" />
            <p className="mt-3 text-center text-xs text-ink-dim">
              Heavy vehicle engine noise
            </p>
          </div>
          <div className="glass-panel rounded-2xl p-4">
            <VehicleImage type="bus" />
            <p className="mt-3 text-center text-xs text-ink-dim">
              Public transport noise
            </p>
          </div>
        </div>

        <div className="mt-16 glass-panel rounded-3xl p-8 text-center sm:p-12 shadow-glow">
          <h2 className="font-display text-3xl font-bold text-ink sm:text-4xl">
            Because peace shouldn&apos;t be a luxury.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-ink-muted">
            Join Kanpur residents building transparent, verifiable evidence for quieter streets,
            study zones, and hospitals.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="btn-primary">
              Create citizen account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/impact" className="btn-secondary">
              View city impact data
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
