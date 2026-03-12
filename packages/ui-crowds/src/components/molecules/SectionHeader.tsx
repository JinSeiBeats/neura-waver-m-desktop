"use client";

import React from "react";
import { LucideIcon } from "lucide-react";

interface SectionHeaderProps {
  icon: LucideIcon;
  title: string;
  iconClassName?: string;
  titleClassName?: string;
  className?: string;
}

export function SectionHeader({
  icon: Icon,
  title,
  iconClassName = "w-5 h-5 text-primary",
  titleClassName = "font-semibold",
  className = "",
}: SectionHeaderProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Icon className={iconClassName} />
      <h3 className={titleClassName}>{title}</h3>
    </div>
  );
}
