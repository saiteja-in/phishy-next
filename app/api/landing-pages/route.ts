import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSessionUserId } from "@/lib/require-session";
import { slugify } from "@/lib/slug";

export async function GET() {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;

  const items = await prisma.landingPage.findMany({
    where: { userId: authResult.userId },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { campaigns: true } } },
  });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });

  let slug =
    typeof body.slug === "string" && body.slug.trim()
      ? slugify(body.slug)
      : slugify(name);

  const redirectUrl =
    typeof body.redirectUrl === "string" && body.redirectUrl.trim()
      ? body.redirectUrl.trim()
      : null;
  const htmlContent =
    typeof body.htmlContent === "string" && body.htmlContent.trim()
      ? body.htmlContent
      : null;
  const capturesCredentials = Boolean(body.capturesCredentials);

  const userId = authResult.userId;

  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? slug : `${slug}-${i}`;
    const exists = await prisma.landingPage.findUnique({
      where: { userId_slug: { userId, slug: candidate } },
    });
    if (!exists) {
      slug = candidate;
      break;
    }
    if (i === 49) {
      return NextResponse.json({ error: "Could not allocate unique slug" }, { status: 409 });
    }
  }

  const created = await prisma.landingPage.create({
    data: {
      userId,
      name,
      slug,
      redirectUrl,
      htmlContent,
      capturesCredentials,
    },
    include: { _count: { select: { campaigns: true } } },
  });
  return NextResponse.json(created, { status: 201 });
}
