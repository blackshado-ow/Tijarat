import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";

export async function POST() {
  try {
    await setSessionCookie("guest-demo", true);

    return NextResponse.json({
      user: {
        id: "guest-demo",
        name: "Guest (Demo Mode)",
        email: "demo@tijarat.ai",
        isDemo: true,
        uniqueIdeaCount: 0,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Could not initialize demo session." },
      { status: 500 }
    );
  }
}
