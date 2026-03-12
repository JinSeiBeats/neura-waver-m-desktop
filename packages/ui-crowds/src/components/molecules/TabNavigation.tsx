"use client";

import React, { ReactNode } from "react";
import { cn } from "../../lib/utils";

export interface Tab {
  id: string;
  label: string;
  icon?: string | ReactNode;
}

export interface TabNavigationProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tabId: string) => void;
  darkMode?: boolean;
  className?: string;
}

export function TabNavigation({
  tabs,
  activeTab,
  onChange,
  darkMode = false,
  className = "",
}: TabNavigationProps) {
  return (
    <div className={className}>
      <div className="grid grid-cols-2 gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              "py-2 px-3 font-medium transition-all flex items-center justify-center gap-2 text-sm rounded-lg",
              activeTab === tab.id
                ? "bg-gradient-to-r from-pink-500 to-blue-500 text-white shadow-lg"
                : darkMode
                  ? "bg-gray-700/50 text-gray-400 hover:bg-gray-700 hover:text-gray-300"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700",
            )}
          >
            {tab.icon && (
              <span className="inline-flex items-center">{tab.icon}</span>
            )}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default TabNavigation;
