"use client";

import React from "react";

export function TruckNoiseIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Illustration of a truck with modified exhaust system"
    >
      {/* Background */}
      <rect width="400" height="300" fill="#0B1020" />
      <rect x="0" y="200" width="400" height="100" fill="#111827" />
      <rect x="20" y="140" width="40" height="110" fill="#1F2A44" opacity="0.4" />
      <rect x="340" y="130" width="50" height="120" fill="#1F2A44" opacity="0.4" />

      {/* Road */}
      <rect x="0" y="220" width="400" height="80" fill="#1F2A44" />
      <line x1="0" y1="260" x2="400" y2="260" stroke="#3B82F6" strokeWidth="2" strokeDasharray="20 10" opacity="0.5" />

      {/* Truck Shadow */}
      <ellipse cx="200" cy="240" rx="100" ry="15" fill="#2D3748" opacity="0.3" />

      {/* Truck Body */}
      <rect x="80" y="160" width="180" height="70" fill="#374151" rx="5" />
      <rect x="260" y="170" width="60" height="50" fill="#4B5563" rx="5" />

      {/* Cab */}
      <rect x="260" y="140" width="60" height="50" fill="#4B5563" rx="5" />
      <rect x="265" y="145" width="50" height="25" fill="#75D7E8" opacity="0.3" rx="3" />

      {/* Wheels */}
      <circle cx="120" cy="230" r="25" fill="#1F2937" stroke="#75D7E8" strokeWidth="2" />
      <circle cx="120" cy="230" r="10" fill="#75D7E8" />
      <circle cx="200" cy="230" r="25" fill="#1F2937" stroke="#75D7E8" strokeWidth="2" />
      <circle cx="200" cy="230" r="10" fill="#75D7E8" />
      <circle cx="300" cy="230" r="25" fill="#1F2937" stroke="#75D7E8" strokeWidth="2" />
      <circle cx="300" cy="230" r="10" fill="#75D7E8" />

      {/* Modified Exhaust - Large */}
      <rect x="80" y="200" width="30" height="20" fill="#C6F36B" opacity="0.8" rx="3" />
      <rect x="50" y="198" width="35" height="24" fill="#C6F36B" opacity="0.6" rx="3" />

      {/* Sound Waves */}
      <path d="M40 195 Q25 210 40 225" stroke="#C6F36B" strokeWidth="2" fill="none" opacity="0.8" />
      <path d="M30 192 Q10 210 30 228" stroke="#C6F36B" strokeWidth="2" fill="none" opacity="0.6" />
      <path d="M20 189 Q-5 210 20 231" stroke="#C6F36B" strokeWidth="2" fill="none" opacity="0.4" />

      {/* Headlights */}
      <ellipse cx="315" cy="175" rx="6" ry="8" fill="#C6F36B" opacity="0.6" />
      <ellipse cx="315" cy="200" rx="6" ry="8" fill="#EF4444" opacity="0.6" />
    </svg>
  );
}
