"use client";

import { type ReactNode } from "react";
import { cn } from "../../lib/utils";

interface StatCardProps {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function StatCard({ label, value, sub, icon, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] p-4",
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">{label}</p>
          <p className="mt-1 text-2xl font-bold text-[var(--color-text)]">{value}</p>
          {sub && <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">{sub}</p>}
        </div>
        {icon && <div className="text-[var(--color-primary)] opacity-70">{icon}</div>}
      </div>
    </div>
  );
}
