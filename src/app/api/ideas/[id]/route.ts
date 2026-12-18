import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializeIdea } from "@/lib/serializers";
import { recalculateReportFromAssumptions } from "@/lib/recalculate";
import { generateMarketReport } from "@/lib/huggingface";
import { IdeaAssumptions, MarketReport, ValidationChecklistItem } from "@/types/vyvsay";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const idea = await prisma.idea.findFirst({
    where: { id, userId: user.id },
    include: {
      qaMessages: { orderBy: { createdAt: "asc" } },
      _count: { select: { qaMessages: true } },
    },
  });

  if (!idea) {
    return NextResponse.json({ error: "Idea not found" }, { status: 404 });
  }

  return NextResponse.json({
    idea: serializeIdea(idea),
    qaMessages: idea.qaMessages.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    })),
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();

  if (user.isDemo && body.demoIdea) {
    const demo = body.demoIdea;
    const baseReport = demo.report as MarketReport;
    let nextReport = baseReport;
    let nextViability = demo.viabilityScore as number;
    let nextScores = {
      demand: demo.demandScore as number,
      competitionGap: demo.competitionGapScore as number,
      purchasingPower: demo.purchasingPowerScore as number,
      executionRisk: demo.executionRiskScore as number,
    };
    let nextAssumptions = demo.assumptions as IdeaAssumptions;
    let nextChecklist = demo.validationChecklist as ValidationChecklistItem[];
    let nextTitle = demo.title as string;
    let nextDescription = demo.description as string;
    let nextSegment = demo.targetSegment as string;
    let nextLocation = demo.targetLocation as string;
    let nextPrice = demo.pricePoint as number;
    let nextIncomeTier = demo.incomeTier as "budget" | "middle" | "affluent";
    let nextCapital = demo.capitalRequired as string;

    if (body.reanalyze) {
      nextTitle = String(body.title || nextTitle).trim();
      nextDescription = String(body.description || nextDescription).trim();
      nextSegment = String(body.targetSegment || nextSegment).trim();
      nextLocation = String(
        body.targetLocation || nextAssumptions.targetLocation
      ).trim();
      nextPrice =
        Number(body.pricePoint) > 0
          ? Number(body.pricePoint)
          : nextAssumptions.pricePoint;
      nextIncomeTier = (["budget", "middle", "affluent"].includes(body.incomeTier)
        ? body.incomeTier
        : nextAssumptions.incomeTier) as "budget" | "middle" | "affluent";

      const regenerated = await generateMarketReport({
        title: nextTitle,
        description: nextDescription,
        targetLocation: nextLocation,
        targetSegment: nextSegment,
        pricePoint: nextPrice,
        incomeTier: nextIncomeTier,
      });

      nextReport = regenerated;
      nextViability = regenerated.viabilityScore;
      nextScores = regenerated.scores;
      nextCapital = regenerated.capitalRequired;
      nextAssumptions = {
        ...nextAssumptions,
        targetLocation: nextLocation,
        pricePoint: nextPrice,
        incomeTier: nextIncomeTier,
        rejectedCompetitorIds: [],
      };
    } else if (body.assumptions) {
      nextAssumptions = body.assumptions as IdeaAssumptions;
      const recalc = recalculateReportFromAssumptions(
        baseReport,
        nextPrice,
        nextLocation,
        nextIncomeTier,
        nextAssumptions
      );
      nextReport = recalc.updatedReport;
      nextViability = recalc.viabilityScore;
      nextScores = recalc.scores;
    }

    if (Array.isArray(body.validationChecklist)) {
      nextChecklist = body.validationChecklist as ValidationChecklistItem[];
    }

    return NextResponse.json({
      idea: {
        ...demo,
        title: nextTitle,
        description: nextDescription,
        targetLocation: nextLocation,
        targetSegment: nextSegment,
        pricePoint: nextPrice,
        incomeTier: nextIncomeTier,
        capitalRequired: nextCapital,
        viabilityScore: nextViability,
        demandScore: nextScores.demand,
        competitionGapScore: nextScores.competitionGap,
        purchasingPowerScore: nextScores.purchasingPower,
        executionRiskScore: nextScores.executionRisk,
        report: nextReport,
        assumptions: nextAssumptions,
        validationChecklist: nextChecklist,
        updatedAt: new Date().toISOString(),
      },
    });
  }

  const existing = await prisma.idea.findFirst({
    where: { id, userId: user.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Idea not found" }, { status: 404 });
  }

  const baseReport = JSON.parse(existing.reportJson) as MarketReport;

  let nextReport = baseReport;
  let nextViability = existing.viabilityScore;
  let nextScores = {
    demand: existing.demandScore,
    competitionGap: existing.competitionGapScore,
    purchasingPower: existing.purchasingPowerScore,
    executionRisk: existing.executionRiskScore,
  };
  let nextAssumptions = JSON.parse(existing.assumptionsJson) as IdeaAssumptions;
  let nextChecklist = JSON.parse(
    existing.validationChecklistJson
  ) as ValidationChecklistItem[];

  if (body.reanalyze) {
    const nextTitle = String(body.title || existing.title).trim();
    const nextDescription = String(
      body.description || existing.description
    ).trim();
    const nextSegment = String(
      body.targetSegment || existing.targetSegment
    ).trim();
    const nextLocation = String(
      body.targetLocation || nextAssumptions.targetLocation
    ).trim();
    const nextPrice =
      Number(body.pricePoint) > 0
        ? Number(body.pricePoint)
        : nextAssumptions.pricePoint;
    const nextIncomeTier = (["budget", "middle", "affluent"].includes(
      body.incomeTier
    )
      ? body.incomeTier
      : nextAssumptions.incomeTier) as "budget" | "middle" | "affluent";

    const regenerated = await generateMarketReport({
      title: nextTitle,
      description: nextDescription,
      targetLocation: nextLocation,
      targetSegment: nextSegment,
      pricePoint: nextPrice,
      incomeTier: nextIncomeTier,
    });

    const refreshedAssumptions: IdeaAssumptions = {
      ...nextAssumptions,
      targetLocation: nextLocation,
      pricePoint: nextPrice,
      incomeTier: nextIncomeTier,
      rejectedCompetitorIds: [],
    };

    const updated = await prisma.idea.update({
      where: { id: existing.id },
      data: {
        title: nextTitle,
        description: nextDescription,
        targetLocation: nextLocation,
        targetSegment: nextSegment,
        pricePoint: nextPrice,
        incomeTier: nextIncomeTier,
        capitalRequired: regenerated.capitalRequired,
        viabilityScore: regenerated.viabilityScore,
        demandScore: regenerated.scores.demand,
        competitionGapScore: regenerated.scores.competitionGap,
        purchasingPowerScore: regenerated.scores.purchasingPower,
        executionRiskScore: regenerated.scores.executionRisk,
        reportJson: JSON.stringify(regenerated),
        assumptionsJson: JSON.stringify(refreshedAssumptions),
        validationChecklistJson: JSON.stringify(nextChecklist),
      },
      include: { _count: { select: { qaMessages: true } } },
    });

    return NextResponse.json({ idea: serializeIdea(updated) });
  }

  if (body.assumptions) {
    nextAssumptions = body.assumptions as IdeaAssumptions;
    const recalc = recalculateReportFromAssumptions(
      baseReport,
      existing.pricePoint,
      existing.targetLocation,
      existing.incomeTier as "budget" | "middle" | "affluent",
      nextAssumptions
    );
    nextReport = recalc.updatedReport;
    nextViability = recalc.viabilityScore;
    nextScores = recalc.scores;
  }

  if (Array.isArray(body.validationChecklist)) {
    nextChecklist = body.validationChecklist as ValidationChecklistItem[];
  }

  const updated = await prisma.idea.update({
    where: { id: existing.id },
    data: {
      viabilityScore: nextViability,
      demandScore: nextScores.demand,
      competitionGapScore: nextScores.competitionGap,
      purchasingPowerScore: nextScores.purchasingPower,
      executionRiskScore: nextScores.executionRisk,
      reportJson: JSON.stringify(nextReport),
      assumptionsJson: JSON.stringify(nextAssumptions),
      validationChecklistJson: JSON.stringify(nextChecklist),
    },
    include: { _count: { select: { qaMessages: true } } },
  });

  return NextResponse.json({ idea: serializeIdea(updated) });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.idea.findFirst({
    where: { id, userId: user.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Idea not found" }, { status: 404 });
  }

  await prisma.idea.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}
