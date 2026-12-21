"use client";

import React from "react";

export function TrafficPoliceIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Illustration of traffic police officer managing traffic"
    >
      {/* Background */}
      <rect width="400" height="300" fill="#0B1020" />
      <rect x="0" y="200" width="400" height="100" fill="#111827" />

      {/* Road */}
      <rect x="0" y="220" width="400" height="80" fill="#1F2A44" />
      <line x1="0" y1="260" x2="400" y2="260" stroke="#3B82F6" strokeWidth="2" strokeDasharray="20 10" opacity="0.5" />

      {/* Traffic Light */}
      <rect x="60" y="80" width="30" height="80" fill="#1F2937" rx="5" />
      <circle cx="75" cy="100" r="8" fill="#EF4444" opacity="0.8" />
      <circle cx="75" cy="125" r="8" fill="#F59E0B" opacity="0.3" />
      <circle cx="75" cy="150" r="8" fill="#10B981" opacity="0.3" />
      <rect x="70" y="160" width="10" height="40" fill="#374151" />

      {/* Police Officer - Simplified Silhouette */}
      <ellipse cx="200" cy="210" rx="40" ry="8" fill="#1F2937" opacity="0.3" />

      {/* Body */}
      <path d="M180 160 L220 160 L220 210 L180 210 Z" fill="#3B82F6" opacity="0.8" />

      {/* Head */}
      <circle cx="200" cy="145" r="20" fill="#1F2937" />

      {/* Hat */}
      <path d="M175 135 L225 135 L225 125 L175 125 Z" fill="#1F2937" />
      <rect x="185" y="120" width="30" height="10" fill="#1F2937" />
      <rect x="195" y="115" width="10" height="8" fill="#3B82F6" opacity="0.6" />

      {/* Arm Raised */}
      <path d="M220 165 L250 130 L260 135 L230 170" stroke="#3B82F6" strokeWidth="8" fill="none" opacity="0.8" />
      <circle cx="255" cy="132" r="8" fill="#1F2937" />

      {/* Other Arm */}
      <path d="M180 165 L160 190 L170 195 L190 170" stroke="#3B82F6" strokeWidth="8" fill="none" opacity="0.8" />

      {/* Whistle Cord */}
      <path d="M200 145 L200 155" stroke="#C6F36B" strokeWidth="2" />
      <circle cx="200" cy="158" r="3" fill="#C6F36B" />

      {/* Badge on chest */}
      <rect x="192" y="170" width="16" height="16" fill="#C6F36B" opacity="0.8" rx="2" />
      <path d="M196 175 L200 180 L208 172" stroke="#0B1020" strokeWidth="2" fill="none" />

      {/* Cars in background */}
      <rect x="300" y="180" width="50" height="25" fill="#374151" rx="5" opacity="0.5" />
      <circle cx="310" cy="205" r="8" fill="#1F2937" opacity="0.5" />
      <circle cx="340" cy="205" r="8" fill="#1F2937" opacity="0.5" />

      <rect x="50" y="185" width="45" height="22" fill="#374151" rx="5" opacity="0.5" />
      <circle cx="60" cy="207" r="7" fill="#1F2937" opacity="0.5" />
      <circle cx="85" cy="207" r="7" fill="#1F2937" opacity="0.5" />
    </svg>
  );
}
