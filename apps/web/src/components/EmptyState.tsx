"use client";

import React from "react";
import { Inbox, Plus, FileText } from "lucide-react";

interface EmptyStateProps {
  icon?: "inbox" | "file";
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
}

export function EmptyState({
  icon = "inbox",
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
}: EmptyStateProps) {
  const IconComponent = icon === "inbox" ? Inbox : FileText;

  const ActionButton = () => {
    if (actionHref) {
      return (
        <a
          href={actionHref}
          className="mt-4 btn-primary !py-2 text-xs"
        >
          <Plus className="h-3.5 w-3.5" /> {actionLabel}
        </a>
      );
    }
    if (onAction) {
      return (
        <button
          onClick={onAction}
          className="mt-4 btn-primary !py-2 text-xs"
        >
          <Plus className="h-3.5 w-3.5" /> {actionLabel}
        </button>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/5">
        <IconComponent className="h-8 w-8 text-ink-dim" />
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-ink-muted">{description}</p>
      <ActionButton />
    </div>
  );
}
