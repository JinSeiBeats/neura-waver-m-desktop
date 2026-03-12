"use client";

interface TooltipPayloadItem {
  name: string;
  value: number | string;
  color?: string;
  dataKey?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  formatValue?: (value: number | string, name: string) => string;
}

export function CustomTooltip({ active, payload, label, formatValue }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div
      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 shadow-lg"
    >
      {label && (
        <p className="mb-1 text-xs font-medium text-[var(--color-text-muted)]">{label}</p>
      )}
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          {entry.color && (
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
          )}
          <span className="text-[var(--color-text-muted)]">{entry.name}:</span>
          <span className="font-semibold text-[var(--color-text)]">
            {formatValue ? formatValue(entry.value, entry.name) : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}
