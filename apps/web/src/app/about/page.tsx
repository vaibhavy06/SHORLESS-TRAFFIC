export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-6">
      <span className="badge border-lime-electric/30 bg-lime-electric/10 text-lime-electric">Mission</span>
      <h1 className="font-display text-4xl font-bold text-ink">About SHORLESS</h1>
      <p className="text-ink-muted leading-relaxed">
        SHORLESS is an independent civic technology initiative born in Kanpur, Uttar Pradesh, designed to help residents document recurring urban noise pollution with dignity, clarity, and privacy.
      </p>
      <div className="glass-panel rounded-2xl p-6 text-sm text-ink-muted leading-relaxed">
        <strong className="text-ink">What SHORLESS is not:</strong> SHORLESS is not a police application, legal tribunal, or government portal. Submitting a report inside SHORLESS does not automatically file a complaint with government authorities unless a verified institutional integration is explicitly configured and disclosed.
      </div>
    </div>
  );
}
