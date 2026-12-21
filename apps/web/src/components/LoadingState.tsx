"use client";

import React from "react";
import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  message?: string;
  size?: "sm" | "md" | "lg";
}

export function LoadingState({ message = "Loading...", size = "md" }: LoadingStateProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  };

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Loader2 className={`animate-spin text-lime-electric ${sizeClasses[size]}`} />
      <p className="mt-3 text-sm text-ink-muted">{message}</p>
    </div>
  );
}
