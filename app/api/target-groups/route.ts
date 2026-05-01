import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSessionUserId } from "@/lib/require-session";

export async function GET() {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;

  const groups = await prisma.targetGroup.findMany({
    where: { userId: authResult.userId },
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { targets: true } },
    },
  });

  return NextResponse.json(groups);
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
  const department = typeof body.department === "string" ? body.department.trim() || null : null;

  const created = await prisma.targetGroup.create({
    data: {
      userId: authResult.userId,
      name,
      department,
    },
    include: { _count: { select: { targets: true } } },
  });

  return NextResponse.json(created, { status: 201 });
}
