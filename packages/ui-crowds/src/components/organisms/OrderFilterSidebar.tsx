"use client";

import React from "react";
import { Badge } from "../atoms/Badge";
import { CustomButton } from "../atoms/CustomButton";
import { Plus } from "lucide-react";

interface OrderFilterSidebarProps {
  orderClass:
    | "offers"
    | "active"
    | "past"
    | "templates"
    | "published"
    | "review"
    | "applications";
  onOrderClassChange: (
    orderClass:
      | "offers"
      | "active"
      | "past"
      | "templates"
      | "published"
      | "review"
      | "applications",
  ) => void;
  onCreateNewOrder?: () => void;
  viewMode?: "creator" | "business";
  className?: string;
}

export const OrderFilterSidebar: React.FC<OrderFilterSidebarProps> = ({
  orderClass,
  onOrderClassChange,
  onCreateNewOrder,
  viewMode = "business",
  className,
}) => {
  // Role-specific filter options
  const getFilterOptions = () => {
    if (viewMode === "creator") {
      return [
        { value: "offers" as const, label: "Angebote", count: 0 },
        { value: "applications" as const, label: "Bewerbungen", count: 0 },
        { value: "review" as const, label: "In Verhandlung", count: 0 },
        { value: "active" as const, label: "Aktive Aufträge", count: 0 },
        { value: "past" as const, label: "Vergangene Aufträge", count: 0 },
        { value: "templates" as const, label: "Vorlagen", count: 0 },
      ];
    }
    // Business view
    return [
      { value: "offers" as const, label: "Angebote", count: 0 },
      { value: "published" as const, label: "Veröffentlicht", count: 0 },
      { value: "review" as const, label: "In Verhandlung", count: 0 },
      { value: "active" as const, label: "Aktive Aufträge", count: 0 },
      { value: "past" as const, label: "Vergangene Aufträge", count: 0 },
      { value: "templates" as const, label: "Vorlagen", count: 0 },
    ];
  };

  const filterOptions = getFilterOptions();

  return (
    <div className={`p-6 space-y-4 ${className}`}>
      {/* Create New Order Button */}
      {onCreateNewOrder && (
        <CustomButton
          onClick={onCreateNewOrder}
          variant="primary"
          className="w-full flex items-center justify-center gap-2 font-semibold"
        >
          <Plus className="w-5 h-5" />
          Neuen Auftrag erstellen
        </CustomButton>
      )}

      <div className="space-y-2">
        <h3 className="font-semibold text-lg mb-4">Filter</h3>

        {filterOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => onOrderClassChange(option.value)}
            className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
              orderClass === option.value
                ? "bg-primary text-white font-medium"
                : "hover:bg-muted"
            }`}
          >
            <div className="flex items-center justify-between">
              <span>{option.label}</span>
              {option.count > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {option.count}
                </Badge>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
