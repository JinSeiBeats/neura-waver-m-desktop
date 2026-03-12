import { create } from "zustand";

interface DesignPanelState {
  // ─── Pages ───────────────────────────────────────────────────────
  selectedPageId: number | null;
  setSelectedPageId: (id: number | null) => void;
  statusFilter: "all" | "draft" | "published" | "archived";
  setStatusFilter: (filter: "all" | "draft" | "published" | "archived") => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // ─── Library ─────────────────────────────────────────────────────
  libraryTypeFilter: "all" | "section" | "page";
  setLibraryTypeFilter: (filter: "all" | "section" | "page") => void;
  libraryCategoryFilter: string;
  setLibraryCategoryFilter: (category: string) => void;
  librarySearchQuery: string;
  setLibrarySearchQuery: (query: string) => void;
  selectedTemplateId: number | null;
  setSelectedTemplateId: (id: number | null) => void;

  // ─── Experiments ─────────────────────────────────────────────────
  experimentsStatusFilter: "all" | "draft" | "running" | "paused" | "completed";
  setExperimentsStatusFilter: (filter: "all" | "draft" | "running" | "paused" | "completed") => void;
  selectedExperimentId: number | null;
  setSelectedExperimentId: (id: number | null) => void;

  // ─── Improve ─────────────────────────────────────────────────────
  improveTab: "overview" | "suggestions" | "history";
  setImproveTab: (tab: "overview" | "suggestions" | "history") => void;
  selectedAnalysisRunId: number | null;
  setSelectedAnalysisRunId: (id: number | null) => void;
  suggestionCategoryFilter: string;
  setSuggestionCategoryFilter: (category: string) => void;
  suggestionSeverityFilter: string;
  setSuggestionSeverityFilter: (severity: string) => void;
  suggestionStatusFilter: string;
  setSuggestionStatusFilter: (status: string) => void;
  activeAnalysisStatus: "idle" | "running" | "completed" | "failed";
  setActiveAnalysisStatus: (status: "idle" | "running" | "completed" | "failed") => void;
}

export const useDesignPanelStore = create<DesignPanelState>((set) => ({
  // ─── Pages ───────────────────────────────────────────────────────
  selectedPageId: null,
  setSelectedPageId: (id) => set({ selectedPageId: id }),
  statusFilter: "all",
  setStatusFilter: (filter) => set({ statusFilter: filter }),
  searchQuery: "",
  setSearchQuery: (query) => set({ searchQuery: query }),

  // ─── Library ─────────────────────────────────────────────────────
  libraryTypeFilter: "all",
  setLibraryTypeFilter: (filter) => set({ libraryTypeFilter: filter }),
  libraryCategoryFilter: "all",
  setLibraryCategoryFilter: (category) => set({ libraryCategoryFilter: category }),
  librarySearchQuery: "",
  setLibrarySearchQuery: (query) => set({ librarySearchQuery: query }),
  selectedTemplateId: null,
  setSelectedTemplateId: (id) => set({ selectedTemplateId: id }),

  // ─── Experiments ─────────────────────────────────────────────────
  experimentsStatusFilter: "all",
  setExperimentsStatusFilter: (filter) => set({ experimentsStatusFilter: filter }),
  selectedExperimentId: null,
  setSelectedExperimentId: (id) => set({ selectedExperimentId: id }),

  // ─── Improve ─────────────────────────────────────────────────────
  improveTab: "overview",
  setImproveTab: (tab) => set({ improveTab: tab }),
  selectedAnalysisRunId: null,
  setSelectedAnalysisRunId: (id) => set({ selectedAnalysisRunId: id }),
  suggestionCategoryFilter: "all",
  setSuggestionCategoryFilter: (category) => set({ suggestionCategoryFilter: category }),
  suggestionSeverityFilter: "all",
  setSuggestionSeverityFilter: (severity) => set({ suggestionSeverityFilter: severity }),
  suggestionStatusFilter: "all",
  setSuggestionStatusFilter: (status) => set({ suggestionStatusFilter: status }),
  activeAnalysisStatus: "idle",
  setActiveAnalysisStatus: (status) => set({ activeAnalysisStatus: status }),
}));
