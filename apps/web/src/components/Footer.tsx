import Link from "next/link";
import { AudioWaveform } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-navy-surface/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime-electric/15 ring-1 ring-lime-electric/40">
                <AudioWaveform className="h-4 w-4 text-lime-electric" />
              </span>
              <span className="font-display text-base font-bold tracking-tight text-ink">
                SHOR<span className="text-lime-electric">LESS</span>
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm text-ink-muted leading-relaxed">
              Because peace shouldn&apos;t be a luxury. An independent civic technology platform
              helping citizens of Kanpur document, understand, and address recurring urban noise.
            </p>
            <p className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/5 px-3.5 py-2.5 text-xs text-amber-200/90 max-w-md">
              <strong>Important notice:</strong> SHORLESS is not a police or government portal.
              Complaints submitted here are not automatically filed with authorities unless a
              verified institutional integration is explicitly announced.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-dim">Platform</h4>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li><Link href="/product" className="hover:text-ink transition">Product</Link></li>
              <li><Link href="/how-it-works" className="hover:text-ink transition">How It Works</Link></li>
              <li><Link href="/explore" className="hover:text-ink transition">Public Noise Map</Link></li>
              <li><Link href="/impact" className="hover:text-ink transition">City Impact</Link></li>
              <li><Link href="/app" className="hover:text-ink transition">Citizen App</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-dim">Trust & Governance</h4>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li><Link href="/about" className="hover:text-ink transition">About</Link></li>
              <li><Link href="/privacy" className="hover:text-ink transition">Privacy & Consent</Link></li>
              <li><Link href="/admin" className="hover:text-ink transition">Admin Dashboard</Link></li>
              <li><Link href="/login" className="hover:text-ink transition">Sign in</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-ink-dim sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SHORLESS Civic Intelligence. Kanpur, Uttar Pradesh, India.</p>
          <p>Spatially blurred public data · Privacy by design</p>
        </div>
      </div>
    </footer>
  );
}
