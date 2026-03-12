"use client";

import React, { useState } from "react";
import {
  MapPin,
  Users,
  Star,
  ChevronDown,
  Instagram,
  Camera,
  Globe,
  Tag,
  Smile,
  Film,
  Languages,
  Plus,
  Heart,
  Building2,
} from "lucide-react";
import { SiTiktok } from "react-icons/si";
import {
  INTERESTS_WHITELIST,
  PERSONALITY_TRAITS_WHITELIST,
  CONTENT_STYLES_WHITELIST,
  COMMON_LANGUAGES,
  LANGUAGES_WHITELIST,
  INDUSTRY_TYPES_WHITELIST,
} from "@crowds/shared";
import { LocationAutocomplete, ToggleStateSwitch } from "../molecules";
import { Separator } from "../atoms";

export interface UserAttributesSidebarProps {
  userProfile: {
    location?: string;
    interests?: string[];
    personalityTraits?: string[];
    contentStyles?: string[];
    languagesSpoken?: string[];
    industryTypes?: string[]; // For business users
    instagramHandle?: string;
    instagramFollowersCount?: number;
    tiktokHandle?: string;
    tiktokFollowersCount?: number;
    youtubeHandle?: string;
    youtubeSubscriberCount?: number;
    ugcSpecialization?: boolean;
    averageRating?: number;
    reviewCount?: number;
    role?: string;
  };
  className?: string;
  // Admin controls
  isAdmin?: boolean;
  viewMode?: "creator" | "business";
  onViewModeChange?: (mode: "creator" | "business") => void;
  // Edit controls
  isEditMode?: boolean;
  onEditModeChange?: (isEdit: boolean) => void;
  onAttributeChange?: (attribute: string, values: string[]) => void;
  // Discovery mode controls
  showFavorites?: boolean;
  isFavoritesActive?: boolean;
  onFavoritesToggle?: () => void;
  isDiscoveryMode?: boolean; // Force show selection interfaces
  onResetFilters?: () => void;
}

interface AttributeItemProps {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  headerActions?: React.ReactNode;
}

const AttributeItem: React.FC<AttributeItemProps> = ({
  label,
  icon,
  children,
  isOpen,
  onToggle,
  headerActions,
}) => (
  <div className="border-b border-accent-dim last:border-b-0">
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between p-4 text-left hover:bg-accent"
    >
      <div className="flex items-center gap-3">
        {icon}
        <span className="font-medium text-secondary-accent">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        {headerActions}
        <ChevronDown
          className={`w-4 h-4 text-secondary-accent-soft transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </div>
    </button>
    {isOpen && <div className="px-4 pb-4">{children}</div>}
  </div>
);

export const UserAttributesSidebar: React.FC<UserAttributesSidebarProps> = ({
  userProfile,
  className,
  isAdmin = false,
  viewMode = "creator",
  onViewModeChange,
  isEditMode = false,
  onEditModeChange,
  onAttributeChange,
  showFavorites = false,
  isFavoritesActive = false,
  onFavoritesToggle,
  isDiscoveryMode = false,
  onResetFilters,
}) => {
  const [openSections, setOpenSections] = useState<Set<string>>(
    new Set(
      showFavorites
        ? [
            "Favorites",
            "Platform",
            "Location",
            viewMode === "business" ? "Industry" : "Interests",
          ]
        : [
            "Platform",
            "Location",
            viewMode === "business" ? "Industry" : "Interests",
          ],
    ),
  );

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

  // Safe value extractor to handle wrapped objects
  const safeValue = (value: any) => {
    if (
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value) &&
      "value" in value
    ) {
      return value.value;
    }
    return value;
  };

  // Safe array extractor
  const safeArray = (value: any): string[] => {
    const extracted = safeValue(value);
    return Array.isArray(extracted) ? extracted : [];
  };

  // Safe number extractor
  const safeNumber = (value: any): number | null => {
    const extracted = safeValue(value);
    return typeof extracted === "number" ? extracted : null;
  };

  // Safe string extractor
  const safeString = (value: any): string | null => {
    const extracted = safeValue(value);
    return typeof extracted === "string" ? extracted : null;
  };

  const platforms = [];
  const instagramHandle = safeString(userProfile.instagramHandle);
  const instagramFollowers = safeNumber(userProfile.instagramFollowersCount);
  const tiktokHandle = safeString(userProfile.tiktokHandle);
  const tiktokFollowers = safeNumber(userProfile.tiktokFollowersCount);
  const ugcSpec = safeValue(userProfile.ugcSpecialization);

  if (instagramHandle) {
    platforms.push({
      name: "Instagram",
      handle: instagramHandle,
      followers: instagramFollowers,
      icon: Instagram,
      color:
        "bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white",
    });
  }
  if (tiktokHandle) {
    platforms.push({
      name: "TikTok",
      handle: tiktokHandle,
      followers: tiktokFollowers,
      icon: SiTiktok,
      color: "bg-black text-white", // TikTok brand colors
    });
  }
  if (ugcSpec) {
    platforms.push({
      name: "UGC",
      handle: "Specialist",
      followers: null,
      icon: Camera,
      color:
        "bg-accent-special-dim text-accent-special border border-accent-special",
    });
  }

  return (
    <div className={`h-full overflow-y-auto scrollbar-hide ${className}`}>
      <div className="p-4 border-b border-accent-dim">
        <h2 className="text-lg font-semibold text-primary">About</h2>
        {/* Admin View Mode Switch */}
        {isAdmin && onViewModeChange && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-nav-accent-dim mb-2">
              Admin View Mode
            </label>
            <ToggleStateSwitch
              options={["Creator", "Business"]}
              defaultSelected={viewMode === "creator" ? 0 : 1}
              onToggle={(selectedIndex, selectedValue) => {
                onViewModeChange(
                  selectedValue.toLowerCase() as "creator" | "business",
                );
              }}
              className="flex gap-1 p-1 border border-nav-accent/65 rounded-lg relative transition-all duration-300"
              thumbClassName="absolute bg-background shadow-sm rounded"
              buttonClassName="flex-1 px-3 py-2 text-sm font-medium rounded transition-all duration-200 relative z-10"
              selectedButtonClassName="text-primary border-primary bg-card"
              unselectedButtonClassName="text-nav-accent/65 hover:text-nav-accent"
            />
          </div>
        )}

        {/* Preview/Edit Switch */}
        {onEditModeChange && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-nav-accent-dim mb-2">
              Edit Mode
            </label>
            <ToggleStateSwitch
              options={["Preview", "Edit"]}
              defaultSelected={isEditMode ? 1 : 0}
              onToggle={(selectedIndex) => {
                onEditModeChange(selectedIndex === 1);
              }}
              className="flex gap-1 p-1 border border-nav-accent/65 rounded-lg relative transition-all duration-300"
              thumbClassName="absolute bg-background shadow-sm rounded"
              buttonClassName="flex-1 px-3 py-2 text-sm font-medium rounded transition-all duration-200 relative z-10"
              selectedButtonClassName="text-primary border-primary bg-card"
              unselectedButtonClassName="text-nav-accent/65 hover:text-nav-accent"
            />
          </div>
        )}
      </div>

      {/* Favorites Section (Discovery mode only) */}
      {showFavorites && (
        <AttributeItem
          label="Favorites"
          icon={<Heart className="w-5 h-5 text-secondary-accent-soft" />}
          isOpen={openSections.has("Favorites")}
          onToggle={() => toggleSection("Favorites")}
          headerActions={
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFavoritesToggle?.();
              }}
              className="hover:scale-110 transition-transform"
              aria-label={
                isFavoritesActive ? "Remove from favorites" : "Add to favorites"
              }
            >
              <Heart
                className={`w-4 h-4 transition-colors ${
                  isFavoritesActive
                    ? "fill-red-500 text-red-500"
                    : "text-nav-accent-dim hover:text-red-500"
                }`}
              />
            </button>
          }
        >
          <div className="text-sm text-nav-accent-dim">
            {isFavoritesActive ? "Showing only favorites" : "Show all creators"}
          </div>
        </AttributeItem>
      )}

      {/* Platform/Social Media */}
      {platforms.length > 0 && (
        <AttributeItem
          label="Platform"
          icon={<Users className="w-5 h-5 text-secondary-accent-soft" />}
          isOpen={openSections.has("Platform")}
          onToggle={() => toggleSection("Platform")}
        >
          <div className="space-y-3 mb-md">
            {platforms.map((platform, index) => {
              // FIX: Ensure icon is properly rendered as React element
              const IconComponent = platform.icon;
              return (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <IconComponent className="w-4 h-4 text-primary" />
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${platform.color}`}
                    >
                      {platform.name}
                    </span>
                  </div>
                  <div className="text-right text-xs text-nav-accent-dim">
                    {platform.handle && (
                      <div className="text-nav-accent-dim">
                        @{platform.handle}
                      </div>
                    )}
                    {platform.followers && (
                      <div className="text-nav-accent-dim">
                        {platform.followers.toLocaleString()} followers
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </AttributeItem>
      )}

      {/* Location */}
      <AttributeItem
        label="Location"
        icon={<MapPin className="w-5 h-5 text-secondary-accent-soft" />}
        isOpen={openSections.has("Location")}
        onToggle={() => toggleSection("Location")}
      >
        {isEditMode || isDiscoveryMode ? (
          <div className="space-y-2">
            <div className="text-xs text-nav-accent-dim mb-2">
              Search and select your location:
            </div>
            <LocationAutocomplete
              value={safeString(userProfile.location) || ""}
              onChange={(location) =>
                onAttributeChange?.("location", [location])
              }
              placeholder="Hamburg, Germany"
              className="w-full mb-xl"
              inputClassName="border-primary"
            />
          </div>
        ) : safeString(userProfile.location) ? (
          <div className="text-sm text-secondary-accent-soft font-medium">
            {safeString(userProfile.location)}
          </div>
        ) : (
          <div className="text-xs text-nav-accent-dim">No location set</div>
        )}
      </AttributeItem>

      {/* Conditional Sections based on viewMode */}
      {viewMode === "business" ? (
        /* Industry Types for Business */
        <AttributeItem
          label="Industry Type"
          icon={<Building2 className="w-5 h-5 text-secondary-accent-soft" />}
          isOpen={openSections.has("Industry")}
          onToggle={() => toggleSection("Industry")}
        >
          {isEditMode || isDiscoveryMode ? (
            // Edit mode: Show all available industry types as clickable options
            <div className="space-y-3 mb-md">
              <div className="text-xs text-nav-accent-dim mb-2">
                Click to select/deselect industry types:
              </div>
              <div className="flex flex-wrap gap-2">
                {INDUSTRY_TYPES_WHITELIST.map((industry) => {
                  const isSelected = safeArray(
                    userProfile.industryTypes,
                  ).includes(industry);
                  return (
                    <button
                      key={industry}
                      onClick={() => {
                        const currentIndustries = safeArray(
                          userProfile.industryTypes,
                        );
                        const newIndustries = isSelected
                          ? currentIndustries.filter((i) => i !== industry)
                          : [...currentIndustries, industry];
                        onAttributeChange?.("industryTypes", newIndustries);
                      }}
                      className={`px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                        isSelected
                          ? "bg-primary text-white"
                          : "border border-nav-accent/65 text-nav-accent/65 hover:text-nav-accent hover:border-nav-accent"
                      }`}
                    >
                      {industry}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : // View mode: Show selected industry types
          safeArray(userProfile.industryTypes).length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {safeArray(userProfile.industryTypes).map((industry, index) => (
                <span
                  key={index}
                  className="px-2 py-1 text-xs attr-business-light rounded-md"
                >
                  {String(industry)}
                </span>
              ))}
            </div>
          ) : (
            <div className="text-xs text-nav-accent-dim">
              No industry types selected
            </div>
          )}
        </AttributeItem>
      ) : (
        /* Creator Sections: Interests, Personality, Content Style */
        <>
          {/* Interests */}
          <AttributeItem
            label="Interests"
            icon={<Tag className="w-5 h-5 text-secondary-accent-soft" />}
            isOpen={openSections.has("Interests")}
            onToggle={() => toggleSection("Interests")}
          >
            {isEditMode || isDiscoveryMode ? (
              // Edit mode: Show all available interests as clickable options
              <div className="space-y-3 mb-md">
                <div className="text-xs text-nav-accent-dim mb-2">
                  Click to select/deselect interests:
                </div>
                <div className="flex flex-wrap gap-2 pb-2">
                  {INTERESTS_WHITELIST.map((interest) => {
                    const isSelected = safeArray(
                      userProfile.interests,
                    ).includes(interest);
                    return (
                      <button
                        key={interest}
                        onClick={() => {
                          const currentInterests = safeArray(
                            userProfile.interests,
                          );
                          const newInterests = isSelected
                            ? currentInterests.filter((i) => i !== interest)
                            : [...currentInterests, interest];
                          onAttributeChange?.("interests", newInterests);
                        }}
                        className={`px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                          isSelected
                            ? "bg-primary text-white"
                            : "border border-nav-accent/65 text-nav-accent/65 hover:text-nav-accent hover:border-nav-accent"
                        }`}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : // View mode: Show selected interests
            safeArray(userProfile.interests).length > 0 ? (
              <div className="flex flex-wrap gap-2 pb-2">
                {safeArray(userProfile.interests).map((interest, index) => (
                  <span
                    key={index}
                    className="px-3 py-2 text-sm font-medium attr-primary-light rounded-md"
                  >
                    {String(interest)}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-xs text-nav-accent-dim">
                No interests selected
              </div>
            )}
          </AttributeItem>

          {/* Personality */}
          <AttributeItem
            label="Personality"
            icon={<Smile className="w-5 h-5 text-secondary-accent-soft" />}
            isOpen={openSections.has("Personality")}
            onToggle={() => toggleSection("Personality")}
          >
            {isEditMode || isDiscoveryMode ? (
              // Edit mode: Clickable personality traits
              <div className="space-y-3 mb-md">
                <div className="text-xs text-nav-accent-dim mb-2">
                  Click to select personality traits:
                </div>
                <div className="flex flex-wrap gap-2 pb-2">
                  {PERSONALITY_TRAITS_WHITELIST.map((trait) => {
                    const isSelected = safeArray(
                      userProfile.personalityTraits,
                    ).includes(trait);
                    return (
                      <button
                        key={trait}
                        onClick={() => {
                          const currentTraits = safeArray(
                            userProfile.personalityTraits,
                          );
                          const newTraits = isSelected
                            ? currentTraits.filter((t) => t !== trait)
                            : [...currentTraits, trait];
                          onAttributeChange?.("personalityTraits", newTraits);
                        }}
                        className={`px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                          isSelected
                            ? "bg-primary text-white"
                            : "border border-nav-accent/65 text-nav-accent/65 hover:text-nav-accent hover:border-nav-accent"
                        }`}
                      >
                        {trait}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : safeArray(userProfile.personalityTraits).length > 0 ? (
              <div className="flex flex-wrap gap-2 pb-2">
                {safeArray(userProfile.personalityTraits).map(
                  (trait, index) => (
                    <span
                      key={index}
                      className="px-3 py-2 text-sm font-medium attr-primary-light rounded-md"
                    >
                      {String(trait)}
                    </span>
                  ),
                )}
              </div>
            ) : (
              <div className="text-xs text-nav-accent-dim">
                No personality traits selected
              </div>
            )}
          </AttributeItem>

          {/* Content Style */}
          <AttributeItem
            label="Content Style"
            icon={<Film className="w-5 h-5 text-secondary-accent-soft" />}
            isOpen={openSections.has("ContentStyle")}
            onToggle={() => toggleSection("ContentStyle")}
          >
            {isEditMode || isDiscoveryMode ? (
              // Edit mode: Clickable content styles
              <div className="space-y-3 mb-md">
                <div className="text-xs text-nav-accent-dim mb-2">
                  Click to select content styles:
                </div>
                <div className="flex flex-wrap gap-2 pb-2">
                  {CONTENT_STYLES_WHITELIST.map((style) => {
                    const isSelected = safeArray(
                      userProfile.contentStyles,
                    ).includes(style);
                    return (
                      <button
                        key={style}
                        onClick={() => {
                          const currentStyles = safeArray(
                            userProfile.contentStyles,
                          );
                          const newStyles = isSelected
                            ? currentStyles.filter((s) => s !== style)
                            : [...currentStyles, style];
                          onAttributeChange?.("contentStyles", newStyles);
                        }}
                        className={`px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                          isSelected
                            ? "bg-primary text-white"
                            : "border border-nav-accent/65 text-nav-accent/65 hover:text-nav-accent hover:border-nav-accent"
                        }`}
                      >
                        {style}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : safeArray(userProfile.contentStyles).length > 0 ? (
              <div className="flex flex-wrap gap-2 pb-2">
                {safeArray(userProfile.contentStyles).map((style, index) => (
                  <span
                    key={index}
                    className="px-3 py-2 text-sm font-medium attr-primary-light rounded-md"
                  >
                    {String(style)}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-xs text-nav-accent-dim">
                No content styles selected
              </div>
            )}
          </AttributeItem>
        </>
      )}

      {/* Languages */}
      <AttributeItem
        label="Languages"
        icon={<Languages className="w-5 h-5 text-secondary-accent-soft" />}
        isOpen={openSections.has("Languages")}
        onToggle={() => toggleSection("Languages")}
      >
        {isEditMode || isDiscoveryMode ? (
          // Edit mode: Show 15 common languages as clickable + custom option
          <div className="space-y-3 mb-md">
            <div className="text-xs text-nav-accent-dim mb-2">
              Click to select languages:
            </div>
            <div className="text-xs text-nav-accent-dim mb-2">
              Current:{" "}
              {safeArray(userProfile.languagesSpoken).join(", ") ||
                "None selected"}
            </div>
            <div className="flex flex-wrap gap-2 pb-2">
              {COMMON_LANGUAGES.map((language) => {
                const currentLanguages = safeArray(userProfile.languagesSpoken);
                // Case-insensitive and exact match checking
                const isSelected = currentLanguages.some(
                  (lang) =>
                    lang.toLowerCase().trim() === language.toLowerCase().trim(),
                );
                // Removed language check console.log for cleaner debugging

                return (
                  <button
                    key={language}
                    onClick={() => {
                      const newLanguages = isSelected
                        ? currentLanguages.filter(
                            (l) =>
                              l.toLowerCase().trim() !==
                              language.toLowerCase().trim(),
                          )
                        : [...currentLanguages, language];
                      console.log(
                        "Language clicked:",
                        language,
                        "isSelected:",
                        isSelected,
                        "newLanguages:",
                        newLanguages,
                      );
                      onAttributeChange?.("languagesSpoken", newLanguages);
                    }}
                    className={`px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                      isSelected
                        ? "bg-primary text-white"
                        : "border border-nav-accent/65 text-nav-accent/65 hover:text-nav-accent hover:border-nav-accent"
                    }`}
                  >
                    {language}
                  </button>
                );
              })}

              {/* Show custom languages as removable containers */}
              {safeArray(userProfile.languagesSpoken)
                .filter((lang) => !COMMON_LANGUAGES.includes(lang as any))
                .map((customLang) => (
                  <button
                    key={`custom-${customLang}`}
                    onClick={() => {
                      const currentLanguages = safeArray(
                        userProfile.languagesSpoken,
                      );
                      const newLanguages = currentLanguages.filter(
                        (l) => l !== customLang,
                      );
                      console.log(
                        "Removing custom language:",
                        customLang,
                        "newLanguages:",
                        newLanguages,
                      );
                      onAttributeChange?.("languagesSpoken", newLanguages);
                    }}
                    className="px-3 py-2 text-sm font-medium rounded-md transition-colors bg-muted text-nav-accent-dim hover:bg-accent"
                  >
                    {customLang} ×
                  </button>
                ))}

              {/* Add Custom Language Button */}
              <button
                onClick={() => {
                  const customLanguage = prompt("Enter a custom language:");
                  if (customLanguage && customLanguage.trim()) {
                    const currentLanguages = safeArray(
                      userProfile.languagesSpoken,
                    );
                    const trimmedLanguage = customLanguage.trim();
                    if (!currentLanguages.includes(trimmedLanguage)) {
                      onAttributeChange?.("languagesSpoken", [
                        ...currentLanguages,
                        trimmedLanguage,
                      ]);
                    }
                  }
                }}
                className="px-2 py-1 text-xs rounded-md attr-secondary-light hover:attr-secondary-medium flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                Custom
              </button>
            </div>
          </div>
        ) : // View mode: Show selected languages
        safeArray(userProfile.languagesSpoken).length > 0 ? (
          <div className="flex flex-wrap gap-2 pb-2">
            {safeArray(userProfile.languagesSpoken).map((language, index) => (
              <span
                key={index}
                className="px-3 py-2 text-sm font-medium attr-primary-light rounded-md"
              >
                {String(language)}
              </span>
            ))}
          </div>
        ) : (
          <div className="text-xs text-nav-accent-dim">
            No languages selected
          </div>
        )}
      </AttributeItem>

      {/* Rating */}
      {safeNumber(userProfile.averageRating) &&
        safeNumber(userProfile.reviewCount) && (
          <AttributeItem
            label="Rating"
            icon={<Star className="w-5 h-5 text-accent-special" />}
            isOpen={openSections.has("Rating")}
            onToggle={() => toggleSection("Rating")}
          >
            <div className="text-center">
              <div className="text-2xl font-bold text-accent-special mb-1">
                {safeNumber(userProfile.averageRating)?.toFixed(1)}
              </div>
              <div className="text-sm text-nav-accent-dim">
                {safeNumber(userProfile.reviewCount)} reviews
              </div>
            </div>
          </AttributeItem>
        )}

      {/* Reset Filters Button (Discovery mode only) */}
      {isDiscoveryMode && onResetFilters && (
        <div className="p-4 border-t border-accent-dim">
          <button
            onClick={onResetFilters}
            className="w-full px-4 py-2 text-sm font-medium text-nav-accent-dim bg-muted hover:bg-accent rounded-md transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
};
