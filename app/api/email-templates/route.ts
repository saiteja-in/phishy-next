import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSessionUserId } from "@/lib/require-session";

export async function GET() {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;

  const items = await prisma.emailTemplate.findMany({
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
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const htmlBody = typeof body.htmlBody === "string" ? body.htmlBody : "";
  if (!name || !subject) {
    return NextResponse.json({ error: "name and subject are required" }, { status: 400 });
  }

  const category = typeof body.category === "string" ? body.category.trim() || null : null;
  const description = typeof body.description === "string" ? body.description.trim() || null : null;

  const created = await prisma.emailTemplate.create({
    data: {
      userId: authResult.userId,
      name,
      subject,
      htmlBody,
      category,
      description,
    },
    include: { _count: { select: { campaigns: true } } },
  });

  return NextResponse.json(created, { status: 201 });
}
