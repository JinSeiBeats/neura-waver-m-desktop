import { cn } from "../../lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string;
  change?: number;
  prefix?: string;
  className?: string;
}

export function KPICard({ title, value, change, prefix, className }: KPICardProps) {
  const isPositive = change !== undefined && change >= 0;

  return (
    <div className={cn("bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5", className)}>
      <p className="text-sm text-[var(--color-text-muted)] mb-1">{title}</p>
      <div className="flex items-end justify-between">
        <p className="text-2xl font-bold text-[var(--color-text)]">
          {prefix}{value}
        </p>
        {change !== undefined && (
          <div
            className={cn(
              "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
              isPositive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            )}
          >
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
    </div>
  );
}
