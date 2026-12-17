import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const COOKIE_NAME = "vyvsay_session";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || "vyvsay-hackathon-dev-secret-change-in-prod";
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function setSessionCookie(userId: string): Promise<void> {
  const token = await createSessionToken(userId);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getUniqueIdeaCount(userId: string): Promise<number> {
  const rows = await prisma.idea.findMany({
    where: { userId },
    select: { title: true },
  });
  return new Set(rows.map((r) => r.title.trim().toLowerCase())).size;
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const userId = payload.userId as string | undefined;
    if (!userId) return null;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        isDemo: true,
        createdAt: true,
      },
    });
    if (!user) return null;

    const uniqueIdeaCount = await getUniqueIdeaCount(user.id);
    return { ...user, uniqueIdeaCount };
  } catch {
    return null;
  }
}
