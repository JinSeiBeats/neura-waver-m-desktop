"use client";

import { useState, useCallback } from "react";

interface DatePreset {
  key: string;
  label: string;
  from: string;
  to: string;
}

interface UseFiltersOptions {
  /** Initial filter values */
  initialValues?: Record<string, string>;
  /** Called when filters are applied */
  onApply?: (params: Record<string, string>) => void;
}

interface UseFiltersResult {
  values: Record<string, string>;
  activePreset: string;
  setFilter: (key: string, value: string) => void;
  applyPreset: (preset: DatePreset, dateKey?: string) => void;
  apply: () => Record<string, string>;
  reset: () => void;
}

function fmt(d: Date): string {
  return d.toISOString().split("T")[0];
}

export function getDefaultPresets(): DatePreset[] {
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

export function useFilters({ initialValues = {}, onApply }: UseFiltersOptions = {}): UseFiltersResult {
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [activePreset, setActivePreset] = useState<string>("");

  const setFilter = useCallback((key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setActivePreset("");
  }, []);

  const applyPreset = useCallback((preset: DatePreset, dateKey = "date") => {
    setActivePreset(preset.key);
    setValues((prev) => ({
      ...prev,
      [`${dateKey}_from`]: preset.from,
      [`${dateKey}_to`]: preset.to,
    }));
  }, []);

  const apply = useCallback(() => {
    const params: Record<string, string> = {};
    for (const [k, v] of Object.entries(values)) {
      if (v) params[k] = v;
    }
    onApply?.(params);
    return params;
  }, [values, onApply]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setActivePreset("");
  }, [initialValues]);

  return { values, activePreset, setFilter, applyPreset, apply, reset };
}
