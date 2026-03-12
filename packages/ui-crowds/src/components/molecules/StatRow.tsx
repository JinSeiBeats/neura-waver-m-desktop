"use client";

import React from "react";

interface StatRowProps {
  label: string;
  value: string | number;
  valueClassName?: string;
  labelClassName?: string;
}

export function StatRow({
  label,
  value,
  valueClassName = "text-sm font-bold",
  labelClassName = "text-sm text-nav-accent-dim",
}: StatRowProps) {
  return (
    <div className="flex justify-between items-center">
      <span className={labelClassName}>{label}</span>
      <span className={valueClassName}>{value}</span>
    </div>
  );
}
