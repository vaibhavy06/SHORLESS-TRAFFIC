"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const u = await login(email, password);
      if (["SUPER_ADMIN", "MODERATOR", "OFFICIAL_PARTNER"].includes(u.role)) {
        router.push("/admin");
      } else {
        router.push("/app");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="glass-panel rounded-3xl p-8">
        <span className="badge border-white/10 bg-white/5 text-ink-muted">
          <Lock className="h-3 w-3" /> Secure Sign In
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold text-ink">Welcome back</h1>
        <p className="mt-1 text-sm text-ink-muted">Sign in to manage complaints and noise logs.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-muted">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-muted">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              placeholder="••••••••"
            />
          </div>
          {error && (
            <p className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? "Signing in..." : "Sign in"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-white/[0.06] bg-navy/60 p-3.5 text-[11px] text-ink-dim space-y-1">
          <div className="font-semibold text-ink-muted">Local Demo Accounts (Seeded)</div>
          <div>Citizen: <code className="text-lime-electric">citizen@shorless.in</code> / <code>Citizen@Shorless123</code></div>
          <div>Admin: <code className="text-cyan-soft">admin@shorless.in</code> / <code>Admin@Shorless123</code></div>
        </div>

        <p className="mt-5 text-center text-xs text-ink-muted">
          New to SHORLESS?{" "}
          <Link href="/register" className="text-lime-electric hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
