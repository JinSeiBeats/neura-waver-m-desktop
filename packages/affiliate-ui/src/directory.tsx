"use client";

import { useState, useMemo } from "react";
import {
  ExternalLink,
  Plus,
  Check,
  Search,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { AffiliateProgram, FilterOption } from "./types";

// ============================================================
// DirectoryList
// Filterable list of affiliate programs from a directory data
// source. Supports tier grouping, region/network filters, search,
// and an "Add to Pipeline" action per program.
// ============================================================

export interface DirectoryListProps {
  /** All affiliate programs to display. */
  programs: AffiliateProgram[];
  /** Website URLs of partners already in the pipeline. */
  existingWebsites?: string[];
  /** Called when "Add to Pipeline" is clicked. */
  onImportPartner?: (
    program: AffiliateProgram
  ) => Promise<{ success: boolean }>;
  /** Tier filter options. */
  tierOptions?: FilterOption[];
  /** Region filter options. */
  regionOptions?: FilterOption[];
  /** Labels for UI strings (consumers pass translations). */
  labels?: DirectoryLabels;
}

export interface DirectoryLabels {
  filterByTier: string;
  filterByRegion: string;
  filterByNetwork: string;
  allNetworks: string;
  searchPrograms: string;
  programs: string;
  commission: string;
  cookie: string;
  network: string;
  region: string;
  qualification: string;
  signup: string;
  addToPipeline: string;
  added: string;
  noResults: string;
  tiers: Record<string, string>;
  regions: Record<string, string>;
}

const DEFAULT_LABELS: DirectoryLabels = {
  filterByTier: "Tier",
  filterByRegion: "Region",
  filterByNetwork: "Network",
  allNetworks: "All Networks",
  searchPrograms: "Search programs...",
  programs: "programs",
  commission: "Commission",
  cookie: "Cookie",
  network: "Network",
  region: "Region",
  qualification: "Qualification",
  signup: "Sign Up",
  addToPipeline: "Add to Pipeline",
  added: "Added",
  noResults: "No programs match the current filters.",
  tiers: {
    all: "All Tiers",
    priority: "Priority",
    secondary: "Secondary",
    high_commission: "High Commission",
    no_program: "No Program",
  },
  regions: {
    all: "All Regions",
    dach: "DACH",
    europe: "Europe",
    global: "Global",
  },
};

const DEFAULT_TIER_OPTIONS: FilterOption[] = [
  { value: "all", label: "All Tiers" },
  { value: "priority", label: "Priority" },
  { value: "secondary", label: "Secondary" },
  { value: "high_commission", label: "High Commission" },
  { value: "no_program", label: "No Program" },
];

const DEFAULT_REGION_OPTIONS: FilterOption[] = [
  { value: "all", label: "All Regions" },
  { value: "dach", label: "DACH" },
  { value: "europe", label: "Europe" },
  { value: "global", label: "Global" },
];

const TIER_ORDER = ["priority", "secondary", "high_commission", "no_program"];

const NETWORK_COLORS: Record<string, string> = {
  AWIN: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  "Impact.com":
    "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  Impact:
    "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  ShareASale:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  "ShareASale / Brandreward":
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  "ADCELL / belboon":
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  UpPromote:
    "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
  "Post Affiliate Pro":
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Direct:
    "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
};

const TIER_COLORS: Record<string, string> = {
  priority:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  secondary:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  high_commission:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  no_program:
    "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
};

const REGION_COLORS: Record<string, string> = {
  dach: "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400",
  europe:
    "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400",
  global:
    "bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400",
};

export function DirectoryList({
  programs,
  existingWebsites = [],
  onImportPartner,
  tierOptions = DEFAULT_TIER_OPTIONS,
  regionOptions = DEFAULT_REGION_OPTIONS,
  labels = DEFAULT_LABELS,
}: DirectoryListProps) {
  const [selectedTier, setSelectedTier] = useState("all");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedNetwork, setSelectedNetwork] = useState("all");
  const [search, setSearch] = useState("");
  const [addedPrograms, setAddedPrograms] = useState<Set<string>>(
    new Set()
  );
  const [expandedProgram, setExpandedProgram] = useState<string | null>(
    null
  );
  const [pendingProgram, setPendingProgram] = useState<string | null>(null);

  const existingSet = useMemo(
    () =>
      new Set(existingWebsites.map((w) => w?.toLowerCase())),
    [existingWebsites]
  );

  // Get unique networks for filter dropdown
  const networks = useMemo(() => {
    const set = new Set<string>();
    programs.forEach((p) => {
      if (p.network) set.add(p.network);
    });
    return Array.from(set).sort();
  }, [programs]);

  // Filter programs
  const filteredPrograms = useMemo(() => {
    return programs.filter((p) => {
      if (selectedTier !== "all" && p.tier !== selectedTier) return false;
      if (selectedRegion !== "all" && p.region !== selectedRegion)
        return false;
      if (selectedNetwork !== "all" && p.network !== selectedNetwork)
        return false;
      if (search) {
        const s = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(s) ||
          p.company?.toLowerCase().includes(s) ||
          p.network?.toLowerCase().includes(s)
        );
      }
      return true;
    });
  }, [programs, selectedTier, selectedRegion, selectedNetwork, search]);

  // Group by tier for display
  const groupedPrograms = useMemo(() => {
    if (selectedTier !== "all") {
      return [{ tier: selectedTier, programs: filteredPrograms }];
    }
    return TIER_ORDER.map((tier) => ({
      tier,
      programs: filteredPrograms.filter((p) => p.tier === tier),
    })).filter((g) => g.programs.length > 0);
  }, [filteredPrograms, selectedTier]);

  const isInPipeline = (program: AffiliateProgram) =>
    existingSet.has(program.websiteUrl.toLowerCase()) ||
    addedPrograms.has(program.name);

  const handleAddToPipeline = async (program: AffiliateProgram) => {
    if (!onImportPartner) return;
    setPendingProgram(program.name);
    try {
      const result = await onImportPartner(program);
      if (result.success) {
        setAddedPrograms((prev) => new Set([...prev, program.name]));
      }
    } finally {
      setPendingProgram(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-white dark:bg-primary-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-primary-700">
        <div className="flex flex-wrap gap-3 items-end">
          {/* Tier filter */}
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
              {labels.filterByTier}
            </label>
            <select
              value={selectedTier}
              onChange={(e) => setSelectedTier(e.target.value)}
              className="rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            >
              {tierOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {labels.tiers[opt.value] || opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Region filter */}
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
              {labels.filterByRegion}
            </label>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            >
              {regionOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {labels.regions[opt.value] || opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Network filter */}
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
              {labels.filterByNetwork}
            </label>
            <select
              value={selectedNetwork}
              onChange={(e) => setSelectedNetwork(e.target.value)}
              className="rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="all">{labels.allNetworks}</option>
              {networks.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
              &nbsp;
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={labels.searchPrograms}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 dark:border-primary-600 dark:bg-primary-900 dark:text-white text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {filteredPrograms.length} {labels.programs}
      </p>

      {/* Program List */}
      {groupedPrograms.length === 0 ? (
        <div className="bg-white dark:bg-primary-800 rounded-xl p-12 text-center shadow-sm border border-gray-100 dark:border-primary-700">
          <p className="text-gray-500 dark:text-gray-400">
            {labels.noResults}
          </p>
        </div>
      ) : (
        groupedPrograms.map((group) => (
          <div key={group.tier} className="space-y-2">
            {/* Tier Header */}
            <div className="flex items-center gap-2 pt-2">
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  TIER_COLORS[group.tier] || TIER_COLORS.no_program
                }`}
              >
                {labels.tiers[group.tier] || group.tier}
              </span>
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {group.programs.length} {labels.programs}
              </span>
            </div>

            {/* Program Cards */}
            <div className="space-y-2">
              {group.programs.map((program) => {
                const inPipeline = isInPipeline(program);
                const isExpanded = expandedProgram === program.name;
                const isAdding = pendingProgram === program.name;

                return (
                  <div
                    key={program.name}
                    className="bg-white dark:bg-primary-800 rounded-xl shadow-sm border border-gray-100 dark:border-primary-700 overflow-hidden"
                  >
                    {/* Main row */}
                    <div className="p-4 flex items-center gap-4">
                      {/* Name + Website */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-gray-900 dark:text-white truncate">
                            {program.name}
                          </h3>
                        </div>
                        <a
                          href={program.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-gray-500 dark:text-gray-400 hover:text-primary-600 inline-flex items-center gap-1"
                        >
                          {program.websiteUrl.replace(
                            /^https?:\/\/(www\.)?/,
                            ""
                          )}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      {/* Network badge */}
                      <div className="hidden sm:block">
                        {program.network ? (
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              NETWORK_COLORS[program.network] ||
                              NETWORK_COLORS.Direct
                            }`}
                          >
                            {program.network}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">
                            &mdash;
                          </span>
                        )}
                      </div>

                      {/* Commission */}
                      <div className="text-right min-w-[80px] hidden md:block">
                        <p className="text-sm font-bold text-gray-900 dark:text-white">
                          {program.commission}
                        </p>
                        <p className="text-xs text-gray-400">
                          {labels.commission}
                        </p>
                      </div>

                      {/* Cookie */}
                      <div className="text-right min-w-[80px] hidden lg:block">
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          {program.cookieDuration || "\u2014"}
                        </p>
                        <p className="text-xs text-gray-400">
                          {labels.cookie}
                        </p>
                      </div>

                      {/* Region */}
                      <div className="hidden md:block">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            REGION_COLORS[program.region] || ""
                          }`}
                        >
                          {labels.regions[program.region] || program.region}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {/* Expand/Collapse */}
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedProgram(
                              isExpanded ? null : program.name
                            )
                          }
                          className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-primary-700 transition-colors"
                          aria-label={isExpanded ? "Collapse details" : "Expand details"}
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>

                        {/* Signup link */}
                        {program.affiliateSignupUrl && (
                          <a
                            href={program.affiliateSignupUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 text-xs font-medium text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-700 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors inline-flex items-center gap-1"
                          >
                            {labels.signup}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}

                        {/* Add to Pipeline */}
                        {inPipeline ? (
                          <span className="px-3 py-1.5 text-xs font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 rounded-lg inline-flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" />
                            {labels.added}
                          </span>
                        ) : onImportPartner ? (
                          <button
                            type="button"
                            onClick={() => handleAddToPipeline(program)}
                            disabled={isAdding}
                            className="px-3 py-1.5 text-xs font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors inline-flex items-center gap-1 disabled:opacity-50"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            {labels.addToPipeline}
                          </button>
                        ) : null}
                      </div>
                    </div>

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="px-4 pb-4 pt-0 border-t border-gray-100 dark:border-primary-700 mt-0">
                        <div className="pt-3 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          {/* Visible on mobile only */}
                          <div className="md:hidden space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-gray-500">
                                {labels.network}:
                              </span>
                              {program.network ? (
                                <span
                                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                    NETWORK_COLORS[program.network] ||
                                    NETWORK_COLORS.Direct
                                  }`}
                                >
                                  {program.network}
                                </span>
                              ) : (
                                "\u2014"
                              )}
                            </div>
                            <div>
                              <span className="text-gray-500">
                                {labels.commission}:
                              </span>{" "}
                              <span className="font-bold text-gray-900 dark:text-white">
                                {program.commission}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">
                                {labels.cookie}:
                              </span>{" "}
                              <span className="text-gray-700 dark:text-gray-300">
                                {program.cookieDuration || "\u2014"}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">
                                {labels.region}:
                              </span>{" "}
                              <span
                                className={`px-2 py-0.5 rounded text-xs font-medium ${
                                  REGION_COLORS[program.region] || ""
                                }`}
                              >
                                {labels.regions[program.region] ||
                                  program.region}
                              </span>
                            </div>
                          </div>

                          {program.qualificationNotes && (
                            <div>
                              <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">
                                {labels.qualification}
                              </p>
                              <p className="text-gray-600 dark:text-gray-400 text-xs leading-relaxed">
                                {program.qualificationNotes}
                              </p>
                            </div>
                          )}
                          {program.notes && (
                            <div>
                              <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Notes
                              </p>
                              <p className="text-gray-600 dark:text-gray-400 text-xs leading-relaxed">
                                {program.notes}
                              </p>
                            </div>
                          )}
                          {program.contactEmail && (
                            <div>
                              <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Contact
                              </p>
                              <a
                                href={`mailto:${program.contactEmail}`}
                                className="text-primary-600 dark:text-primary-400 text-xs hover:underline"
                              >
                                {program.contactEmail}
                              </a>
                            </div>
                          )}
                          {program.minimumPayout && (
                            <div>
                              <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Min. Payout
                              </p>
                              <p className="text-gray-600 dark:text-gray-400 text-xs">
                                {program.minimumPayout}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
