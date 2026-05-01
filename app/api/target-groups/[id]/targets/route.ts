import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSessionUserId } from "@/lib/require-session";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;
  const { id: groupId } = await ctx.params;

  const group = await prisma.targetGroup.findFirst({
    where: { id: groupId, userId: authResult.userId },
  });
  if (!group) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const targets = await prisma.target.findMany({
    where: { groupId, userId: authResult.userId },
    orderBy: { email: "asc" },
  });
  return NextResponse.json(targets);
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;
  const { id: groupId } = await ctx.params;

  const group = await prisma.targetGroup.findFirst({
    where: { id: groupId, userId: authResult.userId },
  });
  if (!group) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email =
    typeof body.email === "string"
      ? body.email.trim().toLowerCase()
      : "";
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
  }

  const firstName = typeof body.firstName === "string" ? body.firstName.trim() || null : null;
  const lastName = typeof body.lastName === "string" ? body.lastName.trim() || null : null;
  const department = typeof body.department === "string" ? body.department.trim() || null : null;

  try {
    const created = await prisma.target.create({
      data: {
        userId: authResult.userId,
        groupId,
        email,
        firstName,
        lastName,
        department,
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (e: unknown) {
    const code = typeof e === "object" && e && "code" in e ? String((e as { code?: string }).code) : "";
    if (code === "P2002") {
      return NextResponse.json({ error: "That email is already in your targets." }, { status: 409 });
    }
    throw e;
  }
}
