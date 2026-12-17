import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateMarketReport } from "@/lib/huggingface";
import { serializeIdea } from "@/lib/serializers";
import { IdeaAssumptions } from "@/types/vyvsay";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ideas = await prisma.idea.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { qaMessages: true } } },
  });

  return NextResponse.json({
    ideas: ideas.map(serializeIdea),
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();
    const targetLocation = String(body.targetLocation || "Bengaluru").trim();
    const targetSegment = String(
      body.targetSegment || "Urban working professionals"
    ).trim();
    const pricePoint = Number(body.pricePoint) > 0 ? Number(body.pricePoint) : 499;
    const incomeTier = (["budget", "middle", "affluent"].includes(body.incomeTier)
      ? body.incomeTier
      : "middle") as "budget" | "middle" | "affluent";

    if (!title || !description) {
      return NextResponse.json(
        { error: "Idea title and description are required." },
        { status: 400 }
      );
    }

    const approvedSources = Array.isArray(body.approvedSources)
      ? body.approvedSources
      : undefined;

    const report = await generateMarketReport({
      title,
      description,
      targetLocation,
      targetSegment,
      pricePoint,
      incomeTier,
      approvedSources,
    });

    const initialAssumptions: IdeaAssumptions = {
      targetLocation,
      pricePoint,
      incomeTier,
      rejectedCompetitorIds: [],
      approvedSections: {
        demographics: "pending",
        competitors: "pending",
        risks: "pending",
      },
      userNotes: {},
    };

    const created = await prisma.idea.create({
      data: {
        userId: user.id,
        title,
        description,
        targetLocation,
        targetSegment,
        pricePoint,
        incomeTier,
        capitalRequired: report.capitalRequired,
        viabilityScore: report.viabilityScore,
        demandScore: report.scores.demand,
        competitionGapScore: report.scores.competitionGap,
        purchasingPowerScore: report.scores.purchasingPower,
        executionRiskScore: report.scores.executionRisk,
        reportJson: JSON.stringify(report),
        assumptionsJson: JSON.stringify(initialAssumptions),
        validationChecklistJson: JSON.stringify(report.validationPlaybook.checklist),
      },
      include: { _count: { select: { qaMessages: true } } },
    });

    return NextResponse.json({ idea: serializeIdea(created) }, { status: 201 });
  } catch (err) {
    console.error("Error creating idea:", err);
    return NextResponse.json(
      { error: "Failed to analyze business idea." },
      { status: 500 }
    );
  }
}
