import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSessionUserId } from "@/lib/require-session";

export async function GET() {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;

  const items = await prisma.sendingProfile.findMany({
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
  const fromName = typeof body.fromName === "string" ? body.fromName.trim() : "";
  const fromEmail =
    typeof body.fromEmail === "string" ? body.fromEmail.trim().toLowerCase() : "";
  if (!name || !fromName || !fromEmail || !fromEmail.includes("@")) {
    return NextResponse.json(
      { error: "name, fromName, and valid fromEmail are required" },
      { status: 400 }
    );
  }

  const replyTo =
    typeof body.replyTo === "string" && body.replyTo.trim()
      ? body.replyTo.trim()
      : null;
  const verified = Boolean(body.verified);

  const created = await prisma.sendingProfile.create({
    data: {
      userId: authResult.userId,
      name,
      fromName,
      fromEmail,
      replyTo,
      verified,
    },
    include: { _count: { select: { campaigns: true } } },
  });
  return NextResponse.json(created, { status: 201 });
}
