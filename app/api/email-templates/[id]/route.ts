import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSessionUserId } from "@/lib/require-session";

async function ownedTemplate(userId: string, id: string) {
  return prisma.emailTemplate.findFirst({
    where: { id, userId },
    include: { _count: { select: { campaigns: true } } },
  });
}

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;
  const { id } = await ctx.params;
  const row = await ownedTemplate(authResult.userId, id);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(row);
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;
  const { id } = await ctx.params;
  const existing = await ownedTemplate(authResult.userId, id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const data: {
    name?: string;
    subject?: string;
    htmlBody?: string;
    category?: string | null;
    description?: string | null;
  } = {};

  if (typeof body.name === "string") data.name = body.name.trim();
  if (typeof body.subject === "string") data.subject = body.subject.trim();
  if (typeof body.htmlBody === "string") data.htmlBody = body.htmlBody;
  if (body.category === null) data.category = null;
  else if (typeof body.category === "string") data.category = body.category.trim() || null;
  if (body.description === null) data.description = null;
  else if (typeof body.description === "string") data.description = body.description.trim() || null;

  const updated = await prisma.emailTemplate.update({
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
  const existing = await ownedTemplate(authResult.userId, id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  try {
    await prisma.emailTemplate.delete({ where: { id } });
  } catch (e: unknown) {
    const code = typeof e === "object" && e && "code" in e ? String((e as { code?: string }).code) : "";
    if (code === "P2003" || code === "P2014") {
      return NextResponse.json(
        { error: "Template is referenced by a campaign and cannot be deleted." },
        { status: 409 }
      );
    }
    throw e;
  }
  return NextResponse.json({ ok: true });
}
