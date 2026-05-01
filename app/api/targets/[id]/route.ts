import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSessionUserId } from "@/lib/require-session";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;
  const { id } = await ctx.params;

  const existing = await prisma.target.findFirst({
    where: { id, userId: authResult.userId },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const data: {
    email?: string;
    firstName?: string | null;
    lastName?: string | null;
    department?: string | null;
    groupId?: string;
  } = {};

  if (typeof body.email === "string") data.email = body.email.trim().toLowerCase();
  if (body.firstName === null) data.firstName = null;
  else if (typeof body.firstName === "string") data.firstName = body.firstName.trim() || null;
  if (body.lastName === null) data.lastName = null;
  else if (typeof body.lastName === "string") data.lastName = body.lastName.trim() || null;
  if (body.department === null) data.department = null;
  else if (typeof body.department === "string") data.department = body.department.trim() || null;
  if (typeof body.groupId === "string") {
    const g = await prisma.targetGroup.findFirst({
      where: { id: body.groupId, userId: authResult.userId },
    });
    if (!g) return NextResponse.json({ error: "Invalid groupId" }, { status: 400 });
    data.groupId = body.groupId;
  }

  try {
    const updated = await prisma.target.update({
      where: { id },
      data,
    });
    return NextResponse.json(updated);
  } catch (e: unknown) {
    const code = typeof e === "object" && e && "code" in e ? String((e as { code?: string }).code) : "";
    if (code === "P2002") {
      return NextResponse.json({ error: "That email is already in your targets." }, { status: 409 });
    }
    throw e;
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;
  const { id } = await ctx.params;

  const existing = await prisma.target.findFirst({
    where: { id, userId: authResult.userId },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  try {
    await prisma.target.delete({ where: { id } });
  } catch (e: unknown) {
    const code = typeof e === "object" && e && "code" in e ? String((e as { code?: string }).code) : "";
    if (code === "P2003" || code === "P2014") {
      return NextResponse.json(
        { error: "Target is used in a campaign and cannot be deleted." },
        { status: 409 }
      );
    }
    throw e;
  }
  return NextResponse.json({ ok: true });
}
