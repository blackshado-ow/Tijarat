import { IdeaAssumptions, MarketReport } from "@/types/vyvsay";

function clamp(val: number, min = 15, max = 98): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

/**
 * Dynamically recalculates viability scores and updates affected risks/strategies
 * when the entrepreneur edits assumptions or rejects/flags competitors in
 * "Review, Correct & Approve".
 */
export function recalculateReportFromAssumptions(
  baseReport: MarketReport,
  originalPrice: number,
  originalLocation: string,
  originalIncomeTier: "budget" | "middle" | "affluent",
  assumptions: IdeaAssumptions
): {
  updatedReport: MarketReport;
  viabilityScore: number;
  scores: MarketReport["scores"];
} {
  const activeCompetitors = baseReport.competitors.filter(
    (c) => !assumptions.rejectedCompetitorIds.includes(c.id)
  );
  const rejectedCount = baseReport.competitors.length - activeCompetitors.length;

  // Price-to-income fit adjustment
  const priceRatio = originalPrice > 0 ? assumptions.pricePoint / originalPrice : 1;
  let purchasingPowerDelta = 0;
  let demandDelta = 0;

  if (assumptions.incomeTier === "budget") {
    if (priceRatio > 1.25) {
      purchasingPowerDelta -= 14;
      demandDelta -= 10;
    } else if (priceRatio < 0.85) {
      purchasingPowerDelta += 8;
      demandDelta += 7;
    }
  } else if (assumptions.incomeTier === "affluent") {
    if (priceRatio >= 1.1) {
      purchasingPowerDelta += 9;
      demandDelta += 4;
    } else if (priceRatio < 0.7) {
      // Underpricing can signal low quality in affluent segments
      purchasingPowerDelta += 4;
      demandDelta -= 3;
    }
  } else {
    // middle
    if (priceRatio > 1.4) {
      purchasingPowerDelta -= 10;
      demandDelta -= 7;
    } else if (priceRatio < 0.8) {
      purchasingPowerDelta += 6;
      demandDelta += 5;
    }
  }

  // Tier shift delta
  if (assumptions.incomeTier !== originalIncomeTier) {
    if (assumptions.incomeTier === "affluent") purchasingPowerDelta += 6;
    if (assumptions.incomeTier === "budget") purchasingPowerDelta -= 5;
  }

  // Location change sensitivity (slight exploratory uncertainty if changed)
  const locationChanged =
    assumptions.targetLocation.trim().toLowerCase() !==
    originalLocation.trim().toLowerCase();
  const executionRiskDelta = locationChanged ? -4 : 0;

  // Rejecting irrelevant competitors widens perceived competition gap
  const competitionGapDelta = rejectedCount * 5;

  // Approval confidence boost
  const approvedCount = Object.values(assumptions.approvedSections).filter(
    (s) => s === "approved"
  ).length;
  const flaggedCount = Object.values(assumptions.approvedSections).filter(
    (s) => s === "flagged"
  ).length;

  const newScores = {
    demand: clamp(baseReport.scores.demand + demandDelta + approvedCount - flaggedCount * 2),
    competitionGap: clamp(baseReport.scores.competitionGap + competitionGapDelta),
    purchasingPower: clamp(baseReport.scores.purchasingPower + purchasingPowerDelta),
    executionRisk: clamp(baseReport.scores.executionRisk + executionRiskDelta + approvedCount),
  };

  const viabilityScore = clamp(
    newScores.demand * 0.32 +
      newScores.competitionGap * 0.25 +
      newScores.purchasingPower * 0.23 +
      newScores.executionRisk * 0.2
  );

  // Dynamically update demographics & risk notes to reflect user's corrected assumptions
  const updatedDemographics = {
    ...baseReport.demographics,
    geoDemand: locationChanged
      ? `Adjusted target market: ${assumptions.targetLocation}. Re-validate local footfall, regional delivery costs, and neighborhood competition before launch.`
      : baseReport.demographics.geoDemand,
    purchasingPowerNote: `Calibrated for ${assumptions.incomeTier} segment at ₹${assumptions.pricePoint} price point (${
      priceRatio > 1.2
        ? "premium positioning — requires strong differentiation"
        : priceRatio < 0.85
          ? "value positioning — higher volume needed for margins"
          : "balanced market-fit pricing"
    }).`,
  };

  const dynamicRiskNote =
    rejectedCount > 0
      ? `You excluded ${rejectedCount} competitor(s) as non-applicable; competition gap improved to ${newScores.competitionGap}/100.`
      : null;

  const updatedReport: MarketReport = {
    ...baseReport,
    viabilityScore,
    scores: newScores,
    demographics: updatedDemographics,
    underservedOpportunities: dynamicRiskNote
      ? [dynamicRiskNote, ...baseReport.underservedOpportunities.filter((o) => !o.startsWith("You excluded"))]
      : baseReport.underservedOpportunities.filter((o) => !o.startsWith("You excluded")),
  };

  return {
    updatedReport,
    viabilityScore,
    scores: newScores,
  };
}
