export const BUG_HUNT_SCORES = {
  cosmetic: 5,
  minor: 10,
  major: 25,
  critical: 50,
  screenshotBonus: 5,
  reproductionStepsBonus: 5,
  duplicate: 0,
} as const;

export type BugSeverity = "cosmetic" | "minor" | "major" | "critical";

export function calculateBugScore(
  severity: BugSeverity,
  hasScreenshot: boolean,
  hasReproductionSteps: boolean
): number {
  let score = BUG_HUNT_SCORES[severity];
  if (hasScreenshot) score += BUG_HUNT_SCORES.screenshotBonus;
  if (hasReproductionSteps) score += BUG_HUNT_SCORES.reproductionStepsBonus;
  return score;
}

export function detectReproductionSteps(description: string): boolean {
  // Check for numbered steps, "steps to reproduce", or sequential markers
  const patterns = [
    /steps?\s*to\s*reproduce/i,
    /schritte\s*(zum|zur)\s*reproduz/i,  // German
    /\d+\.\s+\w/,  // "1. Click on..."
    /step\s*\d+/i,
    /schritt\s*\d+/i,  // German
  ];
  return patterns.some(p => p.test(description));
}
