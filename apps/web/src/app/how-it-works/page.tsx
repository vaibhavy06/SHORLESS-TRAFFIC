import Link from "next/link";
import { ArrowRight } from "lucide-react";

const STEPS = [
  { num: "01", title: "Understand & consent", desc: "SHORLESS requests microphone or location access only when you explicitly start a reading or submit a complaint." },
  { num: "02", title: "Measure & document", desc: "Capture an estimated ambient dB(A) log, pick the noise category, add a clear description, and optionally attach evidence." },
  { num: "03", title: "AI & spatial processing", desc: "The backend blurs coordinates onto a ~300m public grid, checks for nearby recurring incident clusters, and optionally analyzes WAV clips." },
  { num: "04", title: "Transparent tracking", desc: "Track your unique reference ID through Submitted, Acknowledged, Under Review, Forwarded, Action Reported, and Resolved." },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <span className="badge border-cyan-soft/30 bg-cyan-soft/10 text-cyan-soft">Process</span>
      <h1 className="mt-4 font-display text-4xl font-bold text-ink">How SHORLESS works</h1>
      <div className="mt-10 space-y-5">
        {STEPS.map((s) => (
          <div key={s.num} className="glass-panel rounded-2xl p-6 flex flex-col sm:flex-row gap-5">
            <span className="font-display text-3xl font-bold text-lime-electric/80">{s.num}</span>
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">{s.title}</h2>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-10">
        <Link href="/explore" className="btn-secondary">
          Explore the public noise map <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
