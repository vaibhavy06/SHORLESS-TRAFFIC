export default function AdminSettingsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Platform Settings</h1>
        <p className="text-sm text-ink-muted">Operational defaults configured via environment variables.</p>
      </div>
      <div className="glass-panel rounded-2xl p-6 text-sm text-ink-muted space-y-3">
        <div className="flex justify-between border-b border-white/[0.06] pb-2">
          <span>Public Geospatial Blur Grid</span>
          <span className="font-mono text-lime-electric">~300m (0.003°)</span>
        </div>
        <div className="flex justify-between border-b border-white/[0.06] pb-2">
          <span>Collective Cluster Radius / Window</span>
          <span className="font-mono text-cyan-soft">400m / 72h</span>
        </div>
        <div className="flex justify-between border-b border-white/[0.06] pb-2">
          <span>Raw Audio Retention Default</span>
          <span className="font-mono text-ink">30 days</span>
        </div>
        <div className="flex justify-between">
          <span>AI Confidence Threshold</span>
          <span className="font-mono text-ink">0.45 (with uncertain fallback)</span>
        </div>
      </div>
    </div>
  );
}
