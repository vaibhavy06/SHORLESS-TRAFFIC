"use client";

import React from "react";

export function TrafficStopIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Illustration of traffic police stopping a vehicle"
    >
      {/* Background */}
      <rect width="400" height="300" fill="#0B1020" />
      <rect x="0" y="200" width="400" height="100" fill="#111827" />

      {/* Road */}
      <rect x="0" y="220" width="400" height="80" fill="#1F2A44" />
      <line x1="0" y1="260" x2="400" y2="260" stroke="#3B82F6" strokeWidth="2" strokeDasharray="20 10" opacity="0.5" />

      {/* Car being stopped */}
      <ellipse cx="280" cy="240" rx="50" ry="8" fill="#2D3748" opacity="0.3" />
      <path d="M240 210 L260 180 L300 175 L320 180 L340 210 Z" fill="#374151" />
      <circle cx="270" cy="210" r="18" fill="#1F2937" stroke="#75D7E8" strokeWidth="2" />
      <circle cx="270" cy="210" r="7" fill="#75D7E8" />
      <circle cx="310" cy="210" r="18" fill="#1F2937" stroke="#75D7E8" strokeWidth="2" />
      <circle cx="310" cy="210" r="7" fill="#75D7E8" />

      {/* Police Officer */}
      <ellipse cx="150" cy="225" rx="25" ry="6" fill="#2D3748" opacity="0.3" />

      {/* Body */}
      <path d="M135 175 L165 175 L165 220 L135 220 Z" fill="#3B82F6" opacity="0.8" />

      {/* Head */}
      <circle cx="150" cy="165" r="15" fill="#1F2937" />

      {/* Hat */}
      <path d="M130 158 L170 158 L170 152 L130 152 Z" fill="#1F2937" />
      <rect x="140" y="148" width="20" height="6" fill="#1F2937" />
      <rect x="147" y="145" width="6" height="5" fill="#3B82F6" opacity="0.6" />

      {/* Arm Extended (Stop gesture) */}
      <path d="M165 180 L200 155 L210 160 L175 185" stroke="#3B82F6" strokeWidth="6" fill="none" opacity="0.8" />
      <circle cx="205" cy="157" r="6" fill="#1F2937" />

      {/* Other Arm at side */}
      <path d="M135 180 L125 200 L135 205 L145 185" stroke="#3B82F6" strokeWidth="6" fill="none" opacity="0.8" />

      {/* Badge */}
      <rect x="143" y="185" width="14" height="14" fill="#C6F36B" opacity="0.8" rx="2" />

      {/* Stop Sign */}
      <rect x="85" y="120" width="40" height="40" fill="#EF4444" transform="rotate(45 105 140)" rx="2" />
      <text x="105" y="145" fill="white" fontSize="14" fontWeight="bold" textAnchor="middle">STOP</text>

      {/* Traffic Light */}
      <rect x="30" y="90" width="25" height="60" fill="#1F2937" rx="3" />
      <circle cx="42" cy="105" r="6" fill="#EF4444" opacity="0.8" />
      <circle cx="42" cy="125" r="6" fill="#F59E0B" opacity="0.3" />
      <circle cx="42" cy="145" r="6" fill="#10B981" opacity="0.3" />
    </svg>
  );
}
