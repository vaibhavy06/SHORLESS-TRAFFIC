import Link from "next/link";
import { ArrowRight, Cpu, Layers, Lock, Map, Mic, ShieldCheck } from "lucide-react";

export default function ProductPage() {
  const features = [
    { icon: Mic, title: "Local Noise Estimation", desc: "Real-time Web Audio RMS/dB(A) approximation with calibration offset and zero background recording." },
    { icon: Map, title: "Privacy-First Maps", desc: "MapLibre visualizations backed by ~300m grid blurring and recurring hotspot aggregation." },
    { icon: Layers, title: "Collective Reporting Engine", desc: "Detects nearby, recent, same-category reports while preserving every individual case ID." },
    { icon: Cpu, title: "Honest AI Analysis", desc: "Acoustic DSP feature extraction with confidence scores, spectral stats, and uncertain-class fallback." },
    { icon: Lock, title: "Signed Evidence Vault", desc: "UUID storage keys, MIME/size checks, retention expiry, and HMAC-signed expiring download links." },
    { icon: ShieldCheck, title: "Backend RBAC & Audit Logs", desc: "Role enforcement at the API layer for Citizens, Moderators, Official Partners, and Super Admins." },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <span className="badge border-lime-electric/30 bg-lime-electric/10 text-lime-electric">Platform Capabilities</span>
      <h1 className="mt-4 font-display text-4xl font-bold text-ink sm:text-5xl">
        Civic infrastructure engineered for acoustic accountability.
      </h1>
      <p className="mt-4 max-w-2xl text-ink-muted">
        Every screen in SHORLESS—from the citizen noise meter to the administrative triage dashboard—runs on a unified, audited FastAPI + PostgreSQL/PostGIS architecture.
      </p>
      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="glass-panel rounded-2xl p-6">
            <Icon className="h-6 w-6 text-lime-electric" />
            <h2 className="mt-4 font-display text-lg font-semibold text-ink">{title}</h2>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
      <div className="mt-12">
        <Link href="/app/report" className="btn-primary">
          Try the reporting wizard <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
