"use client";

import React from "react";
import { Building2 } from "lucide-react";
import { INDUSTRY_TYPES_WHITELIST } from "@crowds/shared";

export interface IndustrySelectorProps {
  selectedIndustries: string[];
  onIndustriesChange: (industries: string[]) => void;
  className?: string;
}

export const IndustrySelector: React.FC<IndustrySelectorProps> = ({
  selectedIndustries,
  onIndustriesChange,
  className,
}) => {
  const toggleIndustry = (industry: string) => {
    const newIndustries = selectedIndustries.includes(industry)
      ? selectedIndustries.filter((i) => i !== industry)
      : [...selectedIndustries, industry];
    onIndustriesChange(newIndustries);
  };

  return (
    <div className={`space-y-2 max-h-60 overflow-y-auto ${className}`}>
      {INDUSTRY_TYPES_WHITELIST.map((industry) => (
        <label
          key={industry}
          className="flex items-center gap-2 cursor-pointer"
        >
          <input
            type="checkbox"
            checked={selectedIndustries.includes(industry)}
            onChange={() => toggleIndustry(industry)}
            className="rounded border-border text-primary focus:ring-primary"
          />
          <span className="text-sm text-nav-accent-dim">{industry}</span>
        </label>
      ))}
    </div>
  );
};
