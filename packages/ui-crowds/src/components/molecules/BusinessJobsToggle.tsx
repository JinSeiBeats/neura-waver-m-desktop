"use client";

import React from "react";

export type OrderViewType = "businesses" | "jobs";

export interface BusinessJobsToggleProps {
  currentView: OrderViewType;
  onViewChange: (view: OrderViewType) => void;
  className?: string;
}

export const BusinessJobsToggle: React.FC<BusinessJobsToggleProps> = ({
  currentView,
  onViewChange,
  className = "",
}) => {
  return (
    <div
      className={`inline-flex items-center border border-nav-accent/65 rounded-full p-1 transition-all duration-300 ${className}`}
    >
      <button
        onClick={() => onViewChange("jobs")}
        className={`
          px-6 py-2 rounded-full text-sm font-medium transition-all duration-200
          ${
            currentView === "jobs"
              ? "bg-primary text-white shadow-sm"
              : "text-nav-accent/65 hover:text-nav-accent"
          }
        `}
      >
        Jobs
      </button>
      <button
        onClick={() => onViewChange("businesses")}
        className={`
          px-6 py-2 rounded-full text-sm font-medium transition-all duration-200
          ${
            currentView === "businesses"
              ? "bg-primary text-white shadow-sm"
              : "text-nav-accent/65 hover:text-nav-accent"
          }
        `}
      >
        Businesses
      </button>
    </div>
  );
};
