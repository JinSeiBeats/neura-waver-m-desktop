"use client";

import { useState, useEffect, useCallback, type ReactNode } from "react";
import { cn } from "../../lib/utils";

// --- Types ---

interface SelectFilter {
  type: "select";
  key: string;
  label: string;
  fetchUrl?: string;
  options?: Array<{ id: string; name: string }>;
  dependsOn?: string;
}

interface DateRangeFilter {
  type: "dateRange";
  key: string;
  labelFrom: string;
  labelTo: string;
  color?: string;
}

export type FilterConfig = SelectFilter | DateRangeFilter;

interface DatePreset {
  key: string;
  label: string;
  from: string;
  to: string;
}

interface FilterBarProps {
  title?: ReactNode;
  filters: FilterConfig[];
  presets?: DatePreset[];
  onFilter: (params: Record<string, string>) => void;
  autoApply?: boolean;
  className?: string;
}

// --- Helpers ---

function fmt(d: Date): string {
  return d.toISOString().split("T")[0];
}

function defaultPresets(): DatePreset[] {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d7 = new Date(now); d7.setDate(now.getDate() - 6);
  const d30 = new Date(now); d30.setDate(now.getDate() - 29);
  return [
    { key: "today", label: "Today", from: fmt(now), to: fmt(now) },
    { key: "last7", label: "Last 7 days", from: fmt(d7), to: fmt(now) },
    { key: "last30", label: "Last 30 days", from: fmt(d30), to: fmt(now) },
    { key: "thisMonth", label: "This month", from: `${y}-${m}-01`, to: fmt(now) },
    { key: "thisYear", label: "This year", from: `${y}-01-01`, to: fmt(now) },
  ];
}

// --- Component ---

export function FilterBar({ title, filters, presets, onFilter, autoApply = true, className }: FilterBarProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [selectOptions, setSelectOptions] = useState<Record<string, Array<{ id: string; name: string }>>>({});
  const [activePreset, setActivePreset] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const datePresets = presets ?? defaultPresets();

  // Initialize default date values
  useEffect(() => {
    const initial: Record<string, string> = {};
    for (const f of filters) {
      if (f.type === "dateRange") {
        initial[`${f.key}_from`] = `${new Date().getFullYear()}-01-01`;
        initial[`${f.key}_to`] = fmt(new Date());
      }
    }
    setValues((prev) => ({ ...initial, ...prev }));
  }, [filters]);

  // Fetch select options
  useEffect(() => {
    for (const f of filters) {
      if (f.type === "select" && f.fetchUrl) {
        const depValue = f.dependsOn ? values[f.dependsOn] : undefined;
        const url = depValue ? `${f.fetchUrl}?${f.dependsOn}=${depValue}` : f.fetchUrl;
        fetch(url)
          .then((r) => r.json())
          .then((data) => setSelectOptions((prev) => ({ ...prev, [f.key]: data })))
          .catch(() => {});
      } else if (f.type === "select" && f.options) {
        setSelectOptions((prev) => ({ ...prev, [f.key]: f.options! }));
      }
    }
  }, [filters, values]);

  const handleApply = useCallback(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    for (const [k, v] of Object.entries(values)) {
      if (v) params[k] = v;
    }
    onFilter(params);
    setTimeout(() => setLoading(false), 300);
  }, [values, onFilter]);

  const handlePreset = useCallback((p: DatePreset) => {
    setActivePreset(p.key);
    // Apply preset to first dateRange filter
    const dateFilter = filters.find((f) => f.type === "dateRange");
    if (dateFilter) {
      setValues((prev) => ({
        ...prev,
        [`${dateFilter.key}_from`]: p.from,
        [`${dateFilter.key}_to`]: p.to,
      }));
    }
  }, [filters]);

  // Auto-apply on mount
  useEffect(() => {
    if (autoApply) handleApply();
  }, []);

  return (
    <div className={cn("flex flex-wrap items-center gap-3 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] p-3", className)}>
      {title && <div className="text-sm font-semibold text-[var(--color-text)] mr-2">{title}</div>}

      {filters.map((f) => {
        if (f.type === "select") {
          const opts = selectOptions[f.key] ?? [];
          return (
            <div key={f.key} className="flex items-center gap-1.5">
              <span className="text-xs text-[var(--color-text-muted)]">{f.label}</span>
              <select
                value={values[f.key] ?? ""}
                onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-2 py-1 text-sm text-[var(--color-text)]"
              >
                <option value="">All</option>
                {opts.map((o) => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </select>
            </div>
          );
        }

        if (f.type === "dateRange") {
          return (
            <div key={f.key} className="flex items-center gap-1.5">
              <span className="text-xs text-[var(--color-text-muted)]" style={f.color ? { color: f.color } : undefined}>
                {f.labelFrom}
              </span>
              <input
                type="date"
                value={values[`${f.key}_from`] ?? ""}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, [`${f.key}_from`]: e.target.value }));
                  setActivePreset("");
                }}
                className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-2 py-1 text-sm text-[var(--color-text)]"
              />
              <span className="text-xs text-[var(--color-text-muted)]" style={f.color ? { color: f.color } : undefined}>
                {f.labelTo}
              </span>
              <input
                type="date"
                value={values[`${f.key}_to`] ?? ""}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, [`${f.key}_to`]: e.target.value }));
                  setActivePreset("");
                }}
                className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-2 py-1 text-sm text-[var(--color-text)]"
              />
            </div>
          );
        }

        return null;
      })}

      {/* Date presets */}
      {datePresets.length > 0 && (
        <div className="flex items-center gap-1">
          {datePresets.map((p) => (
            <button
              key={p.key}
              onClick={() => handlePreset(p)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                activePreset === p.key
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--color-text-muted)] hover:bg-[var(--color-border)]/50",
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      <button
        onClick={handleApply}
        disabled={loading}
        className="rounded-lg bg-[var(--color-primary)] px-4 py-1.5 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "..." : "Apply"}
      </button>
    </div>
  );
}
