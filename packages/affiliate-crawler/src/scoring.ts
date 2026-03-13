// ---------------------------------------------------------------------------
// ProspectScorer — scores extracted affiliate profiles on a 0-100 scale
// using configurable weights for commission rate, cookie duration, API
// availability, and brand fit.  Includes bonuses / penalties.
// ---------------------------------------------------------------------------

import type {
  ExtractionConfig,
  ExtractedProfile,
  RawProspect,
  ScoreBreakdown,
  ScoredProspect,
} from "./types";

export class ProspectScorer {
  constructor(private config: ExtractionConfig) {}

  /**
   * Score a prospect + its extracted profile.
   *
   * @returns A fully scored prospect with breakdown and recommendation.
   */
  score(prospect: RawProspect, profile: ExtractedProfile): ScoredProspect {
    const weights = this.config.scoringWeights;

    const commissionNorm = this.normalizeCommission(profile.commissionRates);
    const cookieNorm = this.normalizeCookieDuration(profile.cookieDuration);
    const apiNorm = this.scoreApiAccess(profile.dataAccess);

    // Brand fit is seeded from the extraction confidence.  Consumers who
    // inject an AI with scoreRelevance() can use the pipeline's separate
    // brand-fit scoring — here we use a reasonable heuristic.
    const brandFitNorm = this.estimateBrandFit(prospect, profile);

    // Weighted base score (0-100).
    const weightedTotal =
      commissionNorm * weights.commissionRate +
      cookieNorm * weights.cookieDuration +
      apiNorm * weights.apiAvailability +
      brandFitNorm * weights.brandFit;

    // Scale to 0-100.
    const weightSum =
      weights.commissionRate + weights.cookieDuration + weights.apiAvailability + weights.brandFit;
    let score = weightSum > 0 ? (weightedTotal / weightSum) * 100 : 50;

    // Apply bonuses and penalties.
    const bonuses: Array<{ reason: string; points: number }> = [];
    const penalties: Array<{ reason: string; points: number }> = [];

    // Bonus: recurring commissions.
    if (
      profile.commissionRates.some(
        (r) => r.type === "tiered" || r.conditions?.toLowerCase().includes("recurring"),
      )
    ) {
      bonuses.push({ reason: "Tiered or recurring commissions", points: 5 });
    }

    // Bonus: long cookie duration.
    if (profile.cookieDuration.days !== null && profile.cookieDuration.days >= 60) {
      bonuses.push({ reason: `Long cookie duration (${profile.cookieDuration.days}d)`, points: 5 });
    }

    // Bonus: has API documentation.
    if (profile.dataAccess.documentation) {
      bonuses.push({ reason: "API documentation available", points: 3 });
    }

    // Bonus: automatic approval.
    if (profile.requirements.approvalProcess === "automatic") {
      bonuses.push({ reason: "Automatic approval", points: 3 });
    }

    // Bonus: low minimum payout.
    if (profile.paymentTerms.minimumPayout) {
      const amount = parseFloat(profile.paymentTerms.minimumPayout.replace(/[^\d.]/g, ""));
      if (!isNaN(amount) && amount <= 25) {
        bonuses.push({ reason: `Low minimum payout (${profile.paymentTerms.minimumPayout})`, points: 2 });
      }
    }

    // Penalty: very short cookie.
    if (profile.cookieDuration.days !== null && profile.cookieDuration.days <= 1) {
      penalties.push({ reason: `Very short cookie (${profile.cookieDuration.days}d)`, points: -5 });
    }

    // Penalty: geo restrictions.
    if (profile.requirements.geoRestrictions.length > 3) {
      penalties.push({ reason: "Many geo restrictions", points: -3 });
    }

    // Penalty: content restrictions.
    if (profile.requirements.contentRestrictions.length > 3) {
      penalties.push({ reason: "Many content restrictions", points: -3 });
    }

    // Penalty: no contact information at all.
    if (
      !profile.contact.affiliateManagerEmail &&
      !profile.contact.applicationUrl &&
      !profile.contact.supportUrl
    ) {
      penalties.push({ reason: "No contact information found", points: -5 });
    }

    // Penalty: low extraction confidence.
    if (profile.confidence.overall < 0.3) {
      penalties.push({ reason: "Low extraction confidence", points: -5 });
    }

    const bonusTotal = bonuses.reduce((sum, b) => sum + b.points, 0);
    const penaltyTotal = penalties.reduce((sum, p) => sum + p.points, 0);
    score = Math.max(0, Math.min(100, score + bonusTotal + penaltyTotal));

    const scoreBreakdown: ScoreBreakdown = {
      commissionRate: Math.round(commissionNorm * 100),
      cookieDuration: Math.round(cookieNorm * 100),
      apiAvailability: Math.round(apiNorm * 100),
      brandFit: Math.round(brandFitNorm * 100),
      bonuses,
      penalties,
    };

    const recommendation = this.generateRecommendation(prospect, profile, score);

    return {
      ...prospect,
      status: "scored",
      profile,
      score: Math.round(score),
      scoreBreakdown,
      recommendation,
    };
  }

  // ----- Normalization helpers (all return 0-1) -----

  /**
   * Normalize commission rates.
   * - 0% → 0.0
   * - 5% → 0.5
   * - 10%+ → 1.0
   * Uses the highest rate found.
   */
  normalizeCommission(rates: ExtractedProfile["commissionRates"]): number {
    if (rates.length === 0) return 0;

    let maxPct = 0;

    for (const rate of rates) {
      const nums = rate.value.match(/(\d+(?:\.\d+)?)/g);
      if (!nums) continue;

      // Take the highest number mentioned (e.g. "5-15%" → 15).
      const highest = Math.max(...nums.map(Number));

      if (rate.type === "fixed") {
        // Convert fixed amounts to approximate percentage (assume avg order EUR 100).
        maxPct = Math.max(maxPct, highest);
      } else {
        maxPct = Math.max(maxPct, highest);
      }
    }

    // 10% or above = 1.0
    return Math.min(maxPct / 10, 1);
  }

  /**
   * Normalize cookie duration.
   * - 0 days → 0.0
   * - 30 days → 0.33
   * - 60 days → 0.67
   * - 90+ days → 1.0
   */
  normalizeCookieDuration(cookie: ExtractedProfile["cookieDuration"]): number {
    if (cookie.days === null || cookie.days <= 0) return 0;
    return Math.min(cookie.days / 90, 1);
  }

  /**
   * Score API / data access availability.
   * - REST API → 1.0
   * - GraphQL → 1.0
   * - CSV feed → 0.7
   * - XML feed → 0.7
   * - No API → 0.0
   */
  scoreApiAccess(data: ExtractedProfile["dataAccess"]): number {
    if (!data.hasApi) return 0;

    const apiType = (data.apiType ?? "").toLowerCase();

    if (apiType.includes("rest") || apiType.includes("graphql")) return 1.0;
    if (apiType.includes("csv") || apiType.includes("xml")) return 0.7;
    if (apiType.includes("shopify") || apiType.includes("woocommerce")) return 0.6;

    // Has API but unknown type.
    return 0.5;
  }

  /**
   * Estimate brand fit from prospect metadata and vertical terms.
   *
   * This is a heuristic — real brand-fit scoring should use the AI client's
   * `scoreRelevance` method via the pipeline.
   */
  private estimateBrandFit(prospect: RawProspect, profile: ExtractedProfile): number {
    const keywords = this.config.verticalTerms;
    if (keywords.length === 0) return 0.5; // neutral if no vertical terms configured

    const searchText = [
      prospect.name,
      prospect.description ?? "",
      prospect.category ?? "",
      ...Object.values(profile.verticalData),
    ]
      .join(" ")
      .toLowerCase();

    let matchCount = 0;
    for (const kw of keywords) {
      if (searchText.includes(kw.toLowerCase())) matchCount++;
    }

    return Math.min(matchCount / Math.max(keywords.length * 0.5, 1), 1);
  }

  /**
   * Generate a 1-2 sentence human-readable recommendation.
   */
  private generateRecommendation(
    prospect: RawProspect,
    profile: ExtractedProfile,
    score: number,
  ): string {
    const parts: string[] = [];

    // Commission summary.
    if (profile.commissionRates.length > 0) {
      const topRate = profile.commissionRates[0];
      parts.push(`Offers ${topRate.value} commission (${topRate.type})`);
    }

    // Cookie info.
    if (profile.cookieDuration.days !== null) {
      parts.push(`${profile.cookieDuration.days}-day cookie`);
    }

    // API availability.
    if (profile.dataAccess.hasApi) {
      parts.push(`${profile.dataAccess.apiType ?? "API"} available`);
    }

    // Network.
    if (prospect.network) {
      parts.push(`via ${prospect.network}`);
    }

    const summary = parts.length > 0 ? parts.join(", ") + "." : "Limited information available.";

    // Rating label.
    let rating: string;
    if (score >= 80) rating = "Strong candidate";
    else if (score >= 60) rating = "Good prospect";
    else if (score >= 40) rating = "Moderate prospect";
    else rating = "Low priority";

    return `${rating} (${Math.round(score)}/100). ${summary}`;
  }
}
