"use client";

import React from "react";

export function CarExhaustIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Illustration of a car with modified exhaust system"
    >
      {/* Background - Urban Setting */}
      <rect width="400" height="300" fill="#0B1020" />
      <rect x="0" y="200" width="400" height="100" fill="#111827" />
      <rect x="30" y="160" width="50" height="90" fill="#1F2A44" opacity="0.4" />
      <rect x="320" y="150" width="60" height="100" fill="#1F2A44" opacity="0.4" />

      {/* Road */}
      <rect x="0" y="220" width="400" height="80" fill="#1F2A44" />
      <line x1="0" y1="260" x2="400" y2="260" stroke="#3B82F6" strokeWidth="2" strokeDasharray="20 10" opacity="0.5" />

      {/* Car Shadow */}
      <ellipse cx="200" cy="235" rx="80" ry="12" fill="#2D3748" opacity="0.3" />

      {/* Car Body */}
      <path d="M100 200 L120 160 L200 140 L280 160 L300 200 Z" fill="#374151" />
      <path d="M120 160 L200 140 L280 160 L280 200 L120 200 Z" fill="#4B5563" />

      {/* Windows */}
      <path d="M130 165 L160 155 L160 190 L130 190 Z" fill="#75D7E8" opacity="0.3" />
      <path d="M170 152 L230 152 L230 190 L170 190 Z" fill="#75D7E8" opacity="0.3" />
      <path d="M240 155 L270 165 L270 190 L240 190 Z" fill="#75D7E8" opacity="0.3" />

      {/* Wheels */}
      <circle cx="150" cy="200" r="30" fill="#1F2937" stroke="#75D7E8" strokeWidth="2" />
      <circle cx="150" cy="200" r="12" fill="#75D7E8" />
      <circle cx="250" cy="200" r="30" fill="#1F2937" stroke="#75D7E8" strokeWidth="2" />
      <circle cx="250" cy="200" r="12" fill="#75D7E8" />

      {/* Modified Exhaust - Highlighted */}
      <rect x="290" y="190" width="40" height="12" fill="#C6F36B" opacity="0.8" rx="2" />
      <rect x="330" y="188" width="25" height="16" fill="#C6F36B" opacity="0.6" rx="2" />

      {/* Sound Waves */}
      <path d="M360 190 Q375 196 360 202" stroke="#C6F36B" strokeWidth="2" fill="none" opacity="0.8" />
      <path d="M370 187 Q390 196 370 205" stroke="#C6F36B" strokeWidth="2" fill="none" opacity="0.6" />
      <path d="M380 184 Q405 196 380 208" stroke="#C6F36B" strokeWidth="2" fill="none" opacity="0.4" />

      {/* Headlights */}
      <ellipse cx="115" cy="185" rx="8" ry="6" fill="#C6F36B" opacity="0.6" />
      <ellipse cx="285" cy="185" rx="8" ry="6" fill="#EF4444" opacity="0.6" />

      {/* Roof Line */}
      <path d="M140 160 L200 145 L260 160" stroke="#75D7E8" strokeWidth="2" fill="none" opacity="0.5" />
    </svg>
  );
}
