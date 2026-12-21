"use client";

import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({ message, onRetry, retryLabel = "Try again" }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-400/10">
        <AlertCircle className="h-8 w-8 text-rose-400" />
      </div>
      <p className="mt-4 max-w-md text-sm text-ink-muted">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 btn-secondary !py-2 text-xs"
        >
          <RefreshCw className="h-3.5 w-3.5" /> {retryLabel}
        </button>
      )}
    </div>
  );
}
