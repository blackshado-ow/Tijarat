import { NextResponse } from "next/server";
import { getOrCreateDemoUser } from "@/lib/demo-seed";
import { setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const demoUser = await getOrCreateDemoUser();
    await setSessionCookie(demoUser.id);

    const uniqueIdeaCount = await prisma.idea.count({
      where: { userId: demoUser.id },
    });

    return NextResponse.json({
      user: {
        id: demoUser.id,
        name: demoUser.name,
        email: demoUser.email,
        isDemo: demoUser.isDemo,
        uniqueIdeaCount,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Could not initialize demo session." },
      { status: 500 }
    );
  }
}
