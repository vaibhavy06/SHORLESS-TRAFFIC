"use client";

import React from "react";

export function ModifiedVehicleIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Illustration of a vehicle with modified exhaust system"
    >
      {/* Background - Urban Setting */}
      <rect width="400" height="300" fill="#0B1020" />
      <rect x="0" y="200" width="400" height="100" fill="#111827" />
      <rect x="50" y="150" width="80" height="100" fill="#1F2A44" opacity="0.5" />
      <rect x="150" y="120" width="60" height="130" fill="#1F2A44" opacity="0.5" />
      <rect x="280" y="140" width="70" height="110" fill="#1F2A44" opacity="0.5" />

      {/* Road */}
      <rect x="0" y="220" width="400" height="80" fill="#1F2A44" />
      <line x1="0" y1="260" x2="400" y2="260" stroke="#3B82F6" strokeWidth="2" strokeDasharray="20 10" opacity="0.5" />

      {/* Motorcycle Body */}
      <ellipse cx="200" cy="220" rx="60" ry="15" fill="#2D3748" opacity="0.3" />

      {/* Motorcycle Frame */}
      <path d="M140 180 L160 140 L200 130 L240 140 L260 180" stroke="#75D7E8" strokeWidth="3" fill="none" />
      <rect x="170" y="150" width="40" height="30" fill="#75D7E8" opacity="0.2" rx="5" />

      {/* Wheels */}
      <circle cx="160" cy="200" r="25" fill="#1F2937" stroke="#75D7E8" strokeWidth="2" />
      <circle cx="160" cy="200" r="8" fill="#75D7E8" />
      <circle cx="240" cy="200" r="25" fill="#1F2937" stroke="#75D7E8" strokeWidth="2" />
      <circle cx="240" cy="200" r="8" fill="#75D7E8" />

      {/* Modified Exhaust - Highlighted */}
      <path d="M260 185 L320 175 L325 185 L320 195 L260 190 Z" fill="#C6F36B" opacity="0.8" />
      <path d="M320 175 L340 172 L345 182 L340 192 L325 185" fill="#C6F36B" opacity="0.6" />

      {/* Sound Waves */}
      <path d="M350 178 Q365 185 350 192" stroke="#C6F36B" strokeWidth="2" fill="none" opacity="0.8" />
      <path d="M360 175 Q380 185 360 195" stroke="#C6F36B" strokeWidth="2" fill="none" opacity="0.6" />
      <path d="M370 172 Q395 185 370 198" stroke="#C6F36B" strokeWidth="2" fill="none" opacity="0.4" />

      {/* Handlebars */}
      <line x1="190" y1="130" x2="190" y2="110" stroke="#75D7E8" strokeWidth="3" />
      <line x1="175" y1="110" x2="205" y2="110" stroke="#75D7E8" strokeWidth="3" />

      {/* Seat */}
      <ellipse cx="200" cy="145" rx="25" ry="8" fill="#1F2937" />
    </svg>
  );
}
