"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AudioWaveform, LogOut, Menu, Shield, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";

const NAV_LINKS = [
  { href: "/product", label: "Product" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/explore", label: "Noise Map" },
  { href: "/kanpur-help", label: "Kanpur Help" },
  { href: "/impact", label: "Impact" },
  { href: "/app", label: "Citizen App" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const isStaff =
    user && ["SUPER_ADMIN", "MODERATOR", "OFFICIAL_PARTNER"].includes(user.role);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-navy/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-electric/15 ring-1 ring-lime-electric/40 transition group-hover:bg-lime-electric/25">
            <AudioWaveform className="h-5 w-5 text-lime-electric" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-ink">
            SHOR<span className="text-lime-electric">LESS</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href + "/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-1.5 text-sm transition ${
                  active
                    ? "bg-white/10 text-ink font-medium"
                    : "text-ink-muted hover:text-ink hover:bg-white/5"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {isStaff && (
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition ${
                pathname.startsWith("/admin")
                  ? "bg-cyan-soft/15 text-cyan-soft font-medium ring-1 ring-cyan-soft/30"
                  : "text-cyan-soft/90 hover:bg-cyan-soft/10"
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-xs text-ink-muted">
                {user.full_name}
              </span>
              <button
                onClick={() => {
                  logout();
                  router.push("/");
                }}
                className="btn-secondary !px-3.5 !py-1.5 text-xs"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-ink-muted hover:text-ink transition">
                Sign in
              </Link>
              <Link href="/app/report" className="btn-primary !py-2 !px-4 text-xs">
                Report a disturbance
              </Link>
            </>
          )}
        </div>

        <button
          aria-label="Toggle menu"
          className="rounded-lg p-2 text-ink-muted hover:bg-white/5 hover:text-ink md:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/[0.06] bg-navy-surface px-4 pb-5 pt-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2 text-sm text-ink-muted hover:bg-white/5 hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
            {isStaff && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2 text-sm text-cyan-soft hover:bg-cyan-soft/10"
              >
                Admin Dashboard
              </Link>
            )}
            <div className="mt-3 flex gap-2 border-t border-white/[0.06] pt-3">
              {user ? (
                <button
                  onClick={() => {
                    logout();
                    setOpen(false);
                    router.push("/");
                  }}
                  className="btn-secondary w-full text-xs"
                >
                  Sign out
                </button>
              ) : (
                <>
                  <Link href="/login" onClick={() => setOpen(false)} className="btn-secondary flex-1 text-xs">
                    Sign in
                  </Link>
                  <Link href="/register" onClick={() => setOpen(false)} className="btn-primary flex-1 text-xs">
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
