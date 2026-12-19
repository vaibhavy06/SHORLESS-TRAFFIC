export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-6">
      <span className="badge border-cyan-soft/30 bg-cyan-soft/10 text-cyan-soft">Privacy & Security</span>
      <h1 className="font-display text-4xl font-bold text-ink">Privacy by Design</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { t: "Explicit Consent", d: "Microphone sampling and location tagging never happen silently in the background." },
          { t: "Spatial Blurring", d: "Public maps only expose coordinates snapped to a ~300m grid—never exact home locations." },
          { t: "Signed Evidence URLs", d: "Uploaded media is stored outside public web roots and accessed via expiring HMAC-signed links." },
          { t: "Account Deletion", d: "Citizens can deactivate and anonymize their account data via DELETE /api/v1/auth/me." },
          { t: "Limited Audio Retention", d: "Raw audio evidence carries an automatic retention expiry (default 30 days)." },
          { t: "Honest AI Disclaimers", d: "Automated acoustic scores are indications of possible sound source—not legal evidence." },
        ].map((item) => (
          <div key={item.t} className="glass-panel rounded-2xl p-5">
            <h2 className="font-display text-base font-semibold text-ink">{item.t}</h2>
            <p className="mt-1.5 text-sm text-ink-muted">{item.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
