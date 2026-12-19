"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("Kanpur");
  const [consentLoc, setConsentLoc] = useState(true);
  const [consentMic, setConsentMic] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await register({
        full_name: fullName,
        email,
        password,
        city,
        consent_location: consentLoc,
        consent_microphone: consentMic,
      });
      router.push("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="glass-panel rounded-3xl p-8">
        <span className="badge border-lime-electric/30 bg-lime-electric/10 text-lime-electric">
          <ShieldCheck className="h-3 w-3" /> Citizen Account
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold text-ink">Join SHORLESS</h1>
        <p className="mt-1 text-sm text-ink-muted">Document noise disturbances and track follow-ups transparently.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-muted">Full Name</label>
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" placeholder="Rohan Mishra" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-muted">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="you@example.com" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-muted">Password (min 8 chars)</label>
            <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" placeholder="••••••••" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-muted">City</label>
            <input value={city} onChange={(e) => setCity(e.target.value)} className="input-field" />
          </div>
          <label className="flex items-start gap-2 text-xs text-ink-muted cursor-pointer">
            <input type="checkbox" checked={consentLoc} onChange={(e) => setConsentLoc(e.target.checked)} className="mt-0.5 accent-lime-electric" />
            <span>Allow approximate location tagging when I submit complaints (exact coordinates remain private).</span>
          </label>
          <label className="flex items-start gap-2 text-xs text-ink-muted cursor-pointer">
            <input type="checkbox" checked={consentMic} onChange={(e) => setConsentMic(e.target.checked)} className="mt-0.5 accent-lime-electric" />
            <span>Remember my consent preference for on-demand ambient noise estimation.</span>
          </label>

          {error && (
            <p className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? "Creating account..." : "Create Account"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-ink-muted">
          Already have an account?{" "}
          <Link href="/login" className="text-lime-electric hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
