import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { answerContextualQuestion } from "@/lib/huggingface";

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
  });

  if (!idea) {
    return NextResponse.json({ error: "Idea not found" }, { status: 404 });
  }

  const messages = await prisma.qaMessage.findMany({
    where: { ideaId: idea.id },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({
    messages: messages.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    })),
  });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const idea = await prisma.idea.findFirst({
    where: { id, userId: user.id },
  });

  if (!idea) {
    return NextResponse.json({ error: "Idea not found" }, { status: 404 });
  }

  const { sectionKey, sectionTitle, sectionContext, question } = await req.json();
  if (!question || !String(question).trim()) {
    return NextResponse.json({ error: "Question is required." }, { status: 400 });
  }

  const userMsg = await prisma.qaMessage.create({
    data: {
      ideaId: idea.id,
      sectionKey: String(sectionKey || "general"),
      sectionTitle: String(sectionTitle || "Market Viability Report"),
      role: "user",
      content: String(question).trim(),
    },
  });

  const { answer, modelUsed } = await answerContextualQuestion({
    ideaTitle: idea.title,
    targetLocation: idea.targetLocation,
    pricePoint: idea.pricePoint,
    sectionTitle: String(sectionTitle || "Market Viability Report"),
    sectionContext,
    question: String(question).trim(),
  });

  const assistantMsg = await prisma.qaMessage.create({
    data: {
      ideaId: idea.id,
      sectionKey: String(sectionKey || "general"),
      sectionTitle: String(sectionTitle || "Market Viability Report"),
      role: "assistant",
      content: answer,
    },
  });

  return NextResponse.json({
    userMessage: { ...userMsg, createdAt: userMsg.createdAt.toISOString() },
    assistantMessage: {
      ...assistantMsg,
      createdAt: assistantMsg.createdAt.toISOString(),
    },
    modelUsed,
  });
}
