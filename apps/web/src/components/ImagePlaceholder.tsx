"use client";

import React from "react";
import { Image as ImageIcon } from "lucide-react";

interface ImagePlaceholderProps {
  width?: string;
  height?: string;
  alt: string;
  label: string;
  description?: string;
  className?: string;
}

export function ImagePlaceholder({
  width = "100%",
  height = "300px",
  alt,
  label,
  description,
  className = "",
}: ImagePlaceholderProps) {
  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-navy/50 overflow-hidden ${className}`}
      style={{ width, height }}
      role="img"
      aria-label={alt}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-navy/60 via-navy/40 to-cyan-soft/10" />
      <div className="relative z-10 flex flex-col items-center text-center p-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-lime-electric/10">
          <ImageIcon className="h-8 w-8 text-lime-electric" />
        </div>
        <h3 className="mt-4 font-display text-lg font-semibold text-ink">{label}</h3>
        {description && <p className="mt-2 text-sm text-ink-muted max-w-md">{description}</p>}
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-lime-electric via-cyan-soft to-lime-electric" />
    </div>
  );
}
