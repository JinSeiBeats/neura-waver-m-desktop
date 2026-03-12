import type { FlowSelection, FlowSuggestion } from "../types/admin-guided-flow";
import type { AdminNavItem } from "../types/admin";

const HALF_LIFE_DAYS = 14;
const DECAY_RATE = Math.LN2 / HALF_LIFE_DAYS; // ~0.0495
const MIN_COMPLETIONS_FOR_SHORTCUTS = 3;
const MIN_SCORE_FOR_SHORTCUT = 2.0;
const MAX_SUGGESTIONS = 3;

/**
 * Compute suggestion scores for destinations based on selection history.
 * Uses exponential decay with a 14-day half-life -- recent selections matter more.
 * Optionally cross-references recentPages to attach lastVisitedAt timestamps.
 */
export function computeSuggestions(
  selections: FlowSelection[],
  navItems: AdminNavItem[],
  recentPages?: { key: string; visitedAt: number }[]
): FlowSuggestion[] {
  if (selections.length < MIN_COMPLETIONS_FOR_SHORTCUTS) return [];

  const now = Date.now();
  const scores = new Map<string, number>();

  for (const sel of selections) {
    const ageInDays = (now - sel.timestamp) / 86_400_000;
    const weight = Math.exp(-DECAY_RATE * ageInDays);
    scores.set(sel.destKey, (scores.get(sel.destKey) || 0) + weight);
  }

  const itemMap = new Map(navItems.map((item) => [item.key, item]));

  // Build a lookup for recent page visit timestamps
  const visitedAtMap = new Map<string, number>();
  if (recentPages) {
    for (const page of recentPages) {
      visitedAtMap.set(page.key, page.visitedAt);
    }
  }

  const suggestions: FlowSuggestion[] = [];
  for (const [destKey, score] of scores) {
    if (score < MIN_SCORE_FOR_SHORTCUT) continue;
    const item = itemMap.get(destKey);
    if (item) {
      const lastVisitedAt = visitedAtMap.get(destKey);
      suggestions.push({ item, score, lastVisitedAt });
    }
  }

  return suggestions
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_SUGGESTIONS);
}

/**
 * Check if quick-start step should be shown (enough history to suggest shortcuts).
 */
export function shouldShowQuickStart(selections: FlowSelection[]): boolean {
  return selections.length >= MIN_COMPLETIONS_FOR_SHORTCUTS;
}
