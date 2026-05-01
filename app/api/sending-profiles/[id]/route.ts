import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSessionUserId } from "@/lib/require-session";

async function owned(userId: string, id: string) {
  return prisma.sendingProfile.findFirst({
    where: { id, userId },
    include: { _count: { select: { campaigns: true } } },
  });
}

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;
  const { id } = await ctx.params;
  const row = await owned(authResult.userId, id);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(row);
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;
  const { id } = await ctx.params;
  const existing = await owned(authResult.userId, id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const data: {
    name?: string;
    fromName?: string;
    fromEmail?: string;
    replyTo?: string | null;
    verified?: boolean;
  } = {};

  if (typeof body.name === "string") data.name = body.name.trim();
  if (typeof body.fromName === "string") data.fromName = body.fromName.trim();
  if (typeof body.fromEmail === "string") data.fromEmail = body.fromEmail.trim().toLowerCase();
  if (body.replyTo === null) data.replyTo = null;
  else if (typeof body.replyTo === "string") data.replyTo = body.replyTo.trim() || null;
  if (typeof body.verified === "boolean") data.verified = body.verified;

  const updated = await prisma.sendingProfile.update({
    where: { id },
    data,
    include: { _count: { select: { campaigns: true } } },
  });
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;
  const { id } = await ctx.params;
  const existing = await owned(authResult.userId, id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  try {
    await prisma.sendingProfile.delete({ where: { id } });
  } catch (e: unknown) {
    const code = typeof e === "object" && e && "code" in e ? String((e as { code?: string }).code) : "";
    if (code === "P2003" || code === "P2014") {
      return NextResponse.json(
        { error: "Sending profile is referenced by a campaign and cannot be deleted." },
        { status: 409 }
      );
    }
    throw e;
  }
  return NextResponse.json({ ok: true });
}
