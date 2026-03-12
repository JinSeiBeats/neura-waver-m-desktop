"use client";

import React, { useState } from "react";
import {
  Search,
  MapPin,
  Users,
  DollarSign,
  Calendar,
  Star,
  ChevronDown,
  Building2,
} from "lucide-react";
import { INTERESTS_WHITELIST, UserRole } from "@crowds/shared";
import { IndustrySelector } from "../molecules/IndustrySelector";

interface FilterSidebarProps {
  onFiltersChange: (filters: FilterState) => void;
  userRole?: UserRole;
  className?: string;
}

interface FilterState {
  platforms: string[];
  location: string;
  priceRange: { min: number; max: number };
  demographics: {
    ageRange: { min: number; max: number };
    gender: string[];
  };
  interests: string[];
  industryTypes: string[]; // For business users
  followers: { min: number; max: number };
  rating: number;
}

interface FilterItemProps {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
}

const FilterItem: React.FC<FilterItemProps> = ({
  label,
  icon,
  children,
  isOpen,
  onToggle,
}) => (
  <div className="border-b border-border last:border-b-0">
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between p-4 text-left hover:bg-accent"
    >
      <div className="flex items-center gap-3">
        {icon}
        <span className="font-medium text-foreground">{label}</span>
      </div>
      <ChevronDown
        className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`}
      />
    </button>
    {isOpen && <div className="px-4 pb-4">{children}</div>}
  </div>
);

interface RangeSliderProps {
  min: number;
  max: number;
  value: { min: number; max: number };
  onChange: (value: { min: number; max: number }) => void;
  unit?: string;
  formatValue?: (value: number) => string;
}

const RangeSlider: React.FC<RangeSliderProps> = ({
  min,
  max,
  value,
  onChange,
  unit = "",
  formatValue = (v) => `${v}${unit}`,
}) => {
  const handleMinChange = (newMin: number) => {
    if (newMin <= value.max) {
      onChange({ min: newMin, max: value.max });
    }
  };

  const handleMaxChange = (newMax: number) => {
    if (newMax >= value.min) {
      onChange({ min: value.min, max: newMax });
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative h-2 bg-gray-200 rounded">
        <div
          className="absolute h-2 bg-primary rounded"
          style={{
            left: `${((value.min - min) / (max - min)) * 100}%`,
            right: `${100 - ((value.max - min) / (max - min)) * 100}%`,
          }}
        />
      </div>
      <div className="flex items-center gap-2">
        <input
          type="range"
          min={min}
          max={max}
          value={value.min}
          onChange={(e) => handleMinChange(parseInt(e.target.value))}
          className="absolute opacity-0 pointer-events-none"
        />
        <input
          type="range"
          min={min}
          max={max}
          value={value.max}
          onChange={(e) => handleMaxChange(parseInt(e.target.value))}
          className="absolute opacity-0 pointer-events-none"
        />
      </div>
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>{formatValue(value.min)}</span>
        <span>{formatValue(value.max)}</span>
      </div>
    </div>
  );
};

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  onFiltersChange,
  userRole,
  className,
}) => {
  const [openSections, setOpenSections] = useState<Set<string>>(
    new Set(["Platform"]),
  );
  const [filters, setFilters] = useState<FilterState>({
    platforms: [],
    location: "",
    priceRange: { min: 0, max: 10000 },
    demographics: {
      ageRange: { min: 18, max: 65 },
      gender: [],
    },
    interests: [],
    industryTypes: [],
    followers: { min: 0, max: 1000000 },
    rating: 0,
  });

  const toggleSection = (section: string) => {
    setOpenSections((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(section)) {
        newSet.delete(section);
      } else {
        newSet.add(section);
      }
      return newSet;
    });
  };

  const updateFilters = (updates: Partial<FilterState>) => {
    const newFilters = { ...filters, ...updates };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const togglePlatform = (platform: string) => {
    const newPlatforms = filters.platforms.includes(platform)
      ? filters.platforms.filter((p) => p !== platform)
      : [...filters.platforms, platform];
    updateFilters({ platforms: newPlatforms });
  };

  const toggleInterest = (interest: string) => {
    const newInterests = filters.interests.includes(interest)
      ? filters.interests.filter((i) => i !== interest)
      : [...filters.interests, interest];
    updateFilters({ interests: newInterests });
  };

  const handleIndustryTypesChange = (industryTypes: string[]) => {
    updateFilters({ industryTypes });
  };

  const platforms = [
    {
      id: "instagram",
      label: "Instagram",
      color: "bg-accent text-accent-foreground",
    },
    { id: "tiktok", label: "TikTok", color: "bg-muted text-foreground" },
    { id: "ugc", label: "UGC", color: "bg-blue-100 text-blue-700" },
  ];

  const interests = INTERESTS_WHITELIST;

  const cities = [
    "Berlin",
    "Hamburg",
    "München",
    "Köln",
    "Frankfurt",
    "Stuttgart",
    "Düsseldorf",
    "Leipzig",
    "Dortmund",
    "Essen",
  ];

  return (
    <div className={`h-full overflow-y-auto bg-green-50 ${className}`}>
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground">Filter</h2>
      </div>

      {/* Platform Filter */}
      <FilterItem
        label="Platform"
        icon={<Users className="w-5 h-5 text-muted-foreground" />}
        isOpen={openSections.has("Platform")}
        onToggle={() => toggleSection("Platform")}
      >
        <div className="space-y-2">
          {platforms.map((platform) => (
            <label
              key={platform.id}
              className="flex items-center gap-3 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={filters.platforms.includes(platform.id)}
                onChange={() => togglePlatform(platform.id)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <span
                className={`px-2 py-1 rounded text-xs font-medium ${platform.color}`}
              >
                {platform.label}
              </span>
            </label>
          ))}
        </div>
      </FilterItem>

      {/* Location Filter */}
      <FilterItem
        label="Location"
        icon={<MapPin className="w-5 h-5 text-muted-foreground" />}
        isOpen={openSections.has("Location")}
        onToggle={() => toggleSection("Location")}
      >
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search city..."
              value={filters.location}
              onChange={(e) => updateFilters({ location: e.target.value })}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm"
            />
          </div>
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {cities
              .filter((city) =>
                city.toLowerCase().includes(filters.location.toLowerCase()),
              )
              .map((city) => (
                <button
                  key={city}
                  onClick={() => updateFilters({ location: city })}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-accent rounded"
                >
                  {city}
                </button>
              ))}
          </div>
        </div>
      </FilterItem>

      {/* Price Range Filter */}
      <FilterItem
        label="Budget"
        icon={<DollarSign className="w-5 h-5 text-muted-foreground" />}
        isOpen={openSections.has("Budget")}
        onToggle={() => toggleSection("Budget")}
      >
        <RangeSlider
          min={0}
          max={10000}
          value={filters.priceRange}
          onChange={(value) => updateFilters({ priceRange: value })}
          unit="€"
        />
      </FilterItem>

      {/* Demographics Filter */}
      <FilterItem
        label="Demographics"
        icon={<Calendar className="w-5 h-5 text-muted-foreground" />}
        isOpen={openSections.has("Demographics")}
        onToggle={() => toggleSection("Demographics")}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Age Range
            </label>
            <RangeSlider
              min={18}
              max={65}
              value={filters.demographics.ageRange}
              onChange={(value) =>
                updateFilters({
                  demographics: { ...filters.demographics, ageRange: value },
                })
              }
              formatValue={(v) => (v === 65 ? "65+" : v.toString())}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Gender
            </label>
            <div className="space-y-2">
              {["Male", "Female", "Other"].map((gender) => (
                <label
                  key={gender}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={filters.demographics.gender.includes(gender)}
                    onChange={() => {
                      const newGender = filters.demographics.gender.includes(
                        gender,
                      )
                        ? filters.demographics.gender.filter(
                            (g) => g !== gender,
                          )
                        : [...filters.demographics.gender, gender];
                      updateFilters({
                        demographics: {
                          ...filters.demographics,
                          gender: newGender,
                        },
                      });
                    }}
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className="text-sm text-foreground">{gender}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </FilterItem>

      {/* Interests/Industry Filter - Conditional based on user role */}
      {userRole === "BUSINESS" ? (
        <FilterItem
          label="Industry Type"
          icon={<Building2 className="w-5 h-5 text-muted-foreground" />}
          isOpen={openSections.has("Industry")}
          onToggle={() => toggleSection("Industry")}
        >
          <IndustrySelector
            selectedIndustries={filters.industryTypes}
            onIndustriesChange={handleIndustryTypesChange}
          />
        </FilterItem>
      ) : (
        <FilterItem
          label="Interests"
          icon={<Star className="w-5 h-5 text-muted-foreground" />}
          isOpen={openSections.has("Interests")}
          onToggle={() => toggleSection("Interests")}
        >
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {interests.map((interest) => (
              <label
                key={interest}
                className="flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={filters.interests.includes(interest)}
                  onChange={() => toggleInterest(interest)}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="text-sm text-foreground">{interest}</span>
              </label>
            ))}
          </div>
        </FilterItem>
      )}

      {/* Followers Filter */}
      <FilterItem
        label="Followers"
        icon={<Users className="w-5 h-5 text-muted-foreground" />}
        isOpen={openSections.has("Followers")}
        onToggle={() => toggleSection("Followers")}
      >
        <RangeSlider
          min={0}
          max={1000000}
          value={filters.followers}
          onChange={(value) => updateFilters({ followers: value })}
          formatValue={(v) =>
            v >= 1000000
              ? "1M+"
              : v >= 1000
                ? `${(v / 1000).toFixed(0)}K`
                : v.toString()
          }
        />
      </FilterItem>

      {/* Clear Filters */}
      <div className="p-4 border-t border-border">
        <button
          onClick={() => {
            const defaultFilters: FilterState = {
              platforms: [],
              location: "",
              priceRange: { min: 0, max: 10000 },
              demographics: {
                ageRange: { min: 18, max: 65 },
                gender: [],
              },
              interests: [],
              industryTypes: [],
              followers: { min: 0, max: 1000000 },
              rating: 0,
            };
            setFilters(defaultFilters);
            onFiltersChange(defaultFilters);
          }}
          className="w-full px-4 py-2 text-sm font-medium text-foreground bg-muted hover:bg-gray-200 rounded-md transition-colors"
        >
          Clear All Filters
        </button>
      </div>
    </div>
  );
};
