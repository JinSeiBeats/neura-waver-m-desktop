"use client";

import React from "react";

interface ProgressBarProps {
  current: number;
  total: number;
  className?: string;
  barClassName?: string;
  showText?: boolean;
  textFormat?: (current: number, total: number) => string;
}

export function ProgressBar({
  current,
  total,
  className = "",
  barClassName = "bg-primary",
  showText = true,
  textFormat = (curr, tot) => `${curr}/${tot}`,
}: ProgressBarProps) {
  const percentage = (current / total) * 100;

  return (
    <div className={className}>
      <div className="w-full bg-muted rounded-full h-2 mb-1">
        <div
          className={`h-2 rounded-full transition-all ${barClassName}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showText && (
        <p className="text-xs text-nav-accent-dim">
          {textFormat(current, total)}
        </p>
      )}
    </div>
  );
}
