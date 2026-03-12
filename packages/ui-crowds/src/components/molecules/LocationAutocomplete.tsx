"use client";

import React, { useState, useMemo } from "react";
import { MapPin, X } from "lucide-react";
import { Country } from "country-state-city";
import { Textfield } from "../atoms/Textfield";
import { cn } from "../../lib/utils";

// Popular locations to prioritize in suggestions
const POPULAR_LOCATIONS = [
  "Hamburg, Germany",
  "Berlin, Germany",
  "Munich, Germany",
  "Frankfurt, Germany",
  "Cologne, Germany",
  "London, United Kingdom",
  "Paris, France",
  "Amsterdam, Netherlands",
  "Vienna, Austria",
  "Zurich, Switzerland",
  "Barcelona, Spain",
  "Madrid, Spain",
  "Rome, Italy",
  "Milan, Italy",
  "Copenhagen, Denmark",
  "Stockholm, Sweden",
  "Oslo, Norway",
  "Brussels, Belgium",
  "Prague, Czech Republic",
  "Warsaw, Poland",
  "New York, United States",
  "Los Angeles, United States",
  "San Francisco, United States",
  "Toronto, Canada",
  "Vancouver, Canada",
  "Sydney, Australia",
  "Melbourne, Australia",
  "Tokyo, Japan",
  "Seoul, South Korea",
  "Singapore",
];

interface LocationAutocompleteProps {
  value?: string;
  onChange: (location: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
}

export function LocationAutocomplete({
  value = "",
  onChange,
  placeholder = "Enter location...",
  className,
  inputClassName,
  disabled = false,
}: LocationAutocompleteProps) {
  const [inputValue, setInputValue] = useState(value);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  // Combine popular locations with all country names
  const locationData = useMemo(() => {
    const locations = [...POPULAR_LOCATIONS];

    // Add all countries
    Country.getAllCountries().forEach((country) => {
      // Only add if not already in popular locations
      if (!locations.some((loc) => loc.includes(country.name))) {
        locations.push(country.name);
      }
    });

    return locations;
  }, []);

  // Filter suggestions based on input
  const suggestions = useMemo(() => {
    if (inputValue.length < 2) return [];

    const query = inputValue.toLowerCase();
    return locationData
      .filter((location) => location.toLowerCase().includes(query))
      .slice(0, 8) // Limit to 8 suggestions
      .sort((a, b) => {
        // Prioritize matches that start with the query
        const aStartsWith = a.toLowerCase().startsWith(query);
        const bStartsWith = b.toLowerCase().startsWith(query);
        if (aStartsWith && !bStartsWith) return -1;
        if (!aStartsWith && bStartsWith) return 1;

        // Then prioritize popular locations
        const aIsPopular = POPULAR_LOCATIONS.includes(a);
        const bIsPopular = POPULAR_LOCATIONS.includes(b);
        if (aIsPopular && !bIsPopular) return -1;
        if (!aIsPopular && bIsPopular) return 1;

        return 0;
      });
  }, [inputValue, locationData]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    setShowSuggestions(true);
    setSelectedIndex(-1);
  };

  const handleSuggestionClick = (location: string) => {
    setInputValue(location);
    onChange(location);
    setShowSuggestions(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : prev,
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > -1 ? prev - 1 : -1));
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0) {
          handleSuggestionClick(suggestions[selectedIndex]);
        }
        break;
      case "Escape":
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleClear = () => {
    setInputValue("");
    onChange("");
    setShowSuggestions(false);
  };

  const handleFocus = () => {
    if (inputValue.length >= 2 && suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  const handleBlur = () => {
    // Small delay to allow clicking suggestions
    setTimeout(() => setShowSuggestions(false), 150);
  };

  return (
    <div className={cn("relative", className)}>
      <div className="relative">
        <Textfield
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          className="pr-16"
          inputClassName={inputClassName}
        />

        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {inputValue && (
            <button
              onClick={handleClear}
              className="p-1 hover:bg-muted rounded-full transition-colors"
              type="button"
              tabIndex={-1}
            >
              <X className="w-3 h-3 text-nav-accent-dim" />
            </button>
          )}
          <MapPin className="w-4 h-4 text-primary" />
        </div>
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {suggestions.map((location, index) => (
            <button
              key={location}
              onClick={() => handleSuggestionClick(location)}
              className={cn(
                "w-full text-left px-4 py-3 hover:bg-muted transition-colors border-b border-border last:border-0 flex items-center gap-3",
                selectedIndex === index && "bg-muted",
              )}
              type="button"
              tabIndex={-1}
            >
              <MapPin className="w-4 h-4 text-nav-accent-dim flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate text-foreground">
                  {location}
                </div>
                <div className="text-xs text-nav-accent-dim">
                  {POPULAR_LOCATIONS.includes(location)
                    ? "Popular location"
                    : "Country"}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
