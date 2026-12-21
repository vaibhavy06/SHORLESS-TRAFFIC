"use client";

import React from "react";

export function BusNoiseIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Illustration of a bus with engine noise"
    >
      {/* Background */}
      <rect width="400" height="300" fill="#0B1020" />
      <rect x="0" y="200" width="400" height="100" fill="#111827" />
      <rect x="10" y="150" width="30" height="100" fill="#1F2A44" opacity="0.4" />
      <rect x="360" y="140" width="40" height="110" fill="#1F2A44" opacity="0.4" />

      {/* Road */}
      <rect x="0" y="220" width="400" height="80" fill="#1F2A44" />
      <line x1="0" y1="260" x2="400" y2="260" stroke="#3B82F6" strokeWidth="2" strokeDasharray="20 10" opacity="0.5" />

      {/* Bus Shadow */}
      <ellipse cx="200" cy="245" rx="110" ry="12" fill="#2D3748" opacity="0.3" />

      {/* Bus Body */}
      <rect x="60" y="140" width="200" height="90" fill="#4B5563" rx="8" />
      <rect x="70" y="150" width="180" height="50" fill="#75D7E8" opacity="0.3" rx="4" />

      {/* Windows */}
      <rect x="80" y="155" width="25" height="35" fill="#75D7E8" opacity="0.4" rx="2" />
      <rect x="115" y="155" width="25" height="35" fill="#75D7E8" opacity="0.4" rx="2" />
      <rect x="150" y="155" width="25" height="35" fill="#75D7E8" opacity="0.4" rx="2" />
      <rect x="185" y="155" width="25" height="35" fill="#75D7E8" opacity="0.4" rx="2" />
      <rect x="220" y="155" width="25" height="35" fill="#75D7E8" opacity="0.4" rx="2" />

      {/* Wheels */}
      <circle cx="100" cy="230" r="22" fill="#1F2937" stroke="#75D7E8" strokeWidth="2" />
      <circle cx="100" cy="230" r="9" fill="#75D7E8" />
      <circle cx="220" cy="230" r="22" fill="#1F2937" stroke="#75D7E8" strokeWidth="2" />
      <circle cx="220" cy="230" r="9" fill="#75D7E8" />

      {/* Engine Noise Indicator */}
      <rect x="40" y="190" width="25" height="18" fill="#C6F36B" opacity="0.8" rx="2" />
      <rect x="20" y="188" width="25" height="22" fill="#C6F36B" opacity="0.6" rx="2" />

      {/* Sound Waves */}
      <path d="M10 188 Q-5 199 10 210" stroke="#C6F36B" strokeWidth="2" fill="none" opacity="0.8" />
      <path d="M0 185 Q-20 199 0 213" stroke="#C6F36B" strokeWidth="2" fill="none" opacity="0.6" />

      {/* Headlights */}
      <ellipse cx="270" cy="200" rx="8" ry="10" fill="#C6F36B" opacity="0.6" />
      <ellipse cx="270" cy="220" rx="8" ry="10" fill="#EF4444" opacity="0.6" />

      {/* Bus Sign */}
      <rect x="150" y="115" width="80" height="20" fill="#3B82F6" opacity="0.6" rx="3" />
      <text x="190" y="129" fill="white" fontSize="10" textAnchor="middle">BUS</text>
    </svg>
  );
}
