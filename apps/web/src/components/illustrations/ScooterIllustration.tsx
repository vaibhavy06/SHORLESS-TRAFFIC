"use client";

import React from "react";

export function ScooterIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Illustration of a scooter with modified exhaust"
    >
      {/* Background */}
      <rect width="400" height="300" fill="#0B1020" />
      <rect x="0" y="200" width="400" height="100" fill="#111827" />
      <rect x="40" y="150" width="50" height="90" fill="#1F2A44" opacity="0.4" />
      <rect x="310" y="140" width="60" height="100" fill="#1F2A44" opacity="0.4" />

      {/* Road */}
      <rect x="0" y="220" width="400" height="80" fill="#1F2A44" />
      <line x1="0" y1="260" x2="400" y2="260" stroke="#3B82F6" strokeWidth="2" strokeDasharray="20 10" opacity="0.5" />

      {/* Scooter Shadow */}
      <ellipse cx="200" cy="235" rx="50" ry="10" fill="#2D3748" opacity="0.3" />

      {/* Scooter Body */}
      <path d="M150 190 L160 160 L240 160 L250 190 Z" fill="#4B5563" />
      <rect x="165" y="165" width="70" height="20" fill="#374151" rx="5" />

      {/* Handlebars */}
      <line x1="200" y1="160" x2="200" y2="140" stroke="#75D7E8" strokeWidth="3" />
      <line x1="180" y1="140" x2="220" y2="140" stroke="#75D7E8" strokeWidth="3" />

      {/* Wheels */}
      <circle cx="170" cy="210" r="20" fill="#1F2937" stroke="#75D7E8" strokeWidth="2" />
      <circle cx="170" cy="210" r="8" fill="#75D7E8" />
      <circle cx="230" cy="210" r="20" fill="#1F2937" stroke="#75D7E8" strokeWidth="2" />
      <circle cx="230" cy="210" r="8" fill="#75D7E8" />

      {/* Modified Exhaust */}
      <path d="M250 185 L290 180 L295 190 L290 200 L250 195 Z" fill="#C6F36B" opacity="0.8" />
      <path d="M290 180 L310 178 L315 188 L310 198 L295 190" fill="#C6F36B" opacity="0.6" />

      {/* Sound Waves */}
      <path d="M320 182 Q335 189 320 196" stroke="#C6F36B" strokeWidth="2" fill="none" opacity="0.8" />
      <path d="M330 179 Q350 189 330 199" stroke="#C6F36B" strokeWidth="2" fill="none" opacity="0.6" />
      <path d="M340 176 Q365 189 340 202" stroke="#C6F36B" strokeWidth="2" fill="none" opacity="0.4" />

      {/* Headlight */}
      <ellipse cx="245" cy="175" rx="6" ry="5" fill="#C6F36B" opacity="0.6" />
    </svg>
  );
}
