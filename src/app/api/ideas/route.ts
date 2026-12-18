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

  if (user.isDemo) {
    return NextResponse.json({ ideas: [] });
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

    if (user.isDemo) {
      const now = new Date().toISOString();
      return NextResponse.json(
        {
          idea: {
            id: `demo-${Date.now()}`,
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
            report,
            assumptions: initialAssumptions,
            validationChecklist: report.validationPlaybook.checklist,
            createdAt: now,
            updatedAt: now,
            qaCount: 0,
          },
        },
        { status: 201 }
      );
    }

    const userIdeas = await prisma.idea.findMany({
      where: { userId: user.id },
      select: { id: true, title: true },
    });
    const existingSameTitle = userIdeas.find(
      (i) => i.title.trim().toLowerCase() === title.toLowerCase()
    );

    const payload = {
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
    };

    const saved = existingSameTitle
      ? await prisma.idea.update({
          where: { id: existingSameTitle.id },
          data: payload,
          include: { _count: { select: { qaMessages: true } } },
        })
      : await prisma.idea.create({
          data: {
            userId: user.id,
            ...payload,
          },
          include: { _count: { select: { qaMessages: true } } },
        });

    return NextResponse.json(
      { idea: serializeIdea(saved) },
      { status: existingSameTitle ? 200 : 201 }
    );
  } catch (err) {
    console.error("Error creating idea:", err);
    return NextResponse.json(
      { error: "Failed to analyze business idea." },
      { status: 500 }
    );
  }
}
