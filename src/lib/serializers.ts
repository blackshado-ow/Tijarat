import { Idea } from "@prisma/client";
import { IdeaAssumptions, IdeaRecord, MarketReport, ValidationChecklistItem } from "@/types/vyvsay";

export function serializeIdea(
  idea: Idea & { _count?: { qaMessages: number } }
): IdeaRecord {
  const report = JSON.parse(idea.reportJson) as MarketReport;
  const assumptions = JSON.parse(idea.assumptionsJson) as IdeaAssumptions;
  const validationChecklist = JSON.parse(
    idea.validationChecklistJson
  ) as ValidationChecklistItem[];

  return {
    id: idea.id,
    userId: idea.userId,
    title: idea.title,
    description: idea.description,
    targetLocation: idea.targetLocation,
    targetSegment: idea.targetSegment,
    pricePoint: idea.pricePoint,
    incomeTier: idea.incomeTier as "budget" | "middle" | "affluent",
    capitalRequired: idea.capitalRequired,
    viabilityScore: idea.viabilityScore,
    demandScore: idea.demandScore,
    competitionGapScore: idea.competitionGapScore,
    purchasingPowerScore: idea.purchasingPowerScore,
    executionRiskScore: idea.executionRiskScore,
    report,
    assumptions,
    validationChecklist,
    createdAt: idea.createdAt.toISOString(),
    updatedAt: idea.updatedAt.toISOString(),
    qaCount: idea._count?.qaMessages,
  };
}
