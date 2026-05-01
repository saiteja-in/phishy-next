import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSessionUserId } from "@/lib/require-session";
import { slugify } from "@/lib/slug";

async function owned(userId: string, id: string) {
  return prisma.landingPage.findFirst({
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
    slug?: string;
    redirectUrl?: string | null;
    htmlContent?: string | null;
    capturesCredentials?: boolean;
  } = {};

  if (typeof body.name === "string") data.name = body.name.trim();
  if (typeof body.slug === "string" && body.slug.trim()) data.slug = slugify(body.slug);
  if (body.redirectUrl === null) data.redirectUrl = null;
  else if (typeof body.redirectUrl === "string") data.redirectUrl = body.redirectUrl.trim() || null;
  if (body.htmlContent === null) data.htmlContent = null;
  else if (typeof body.htmlContent === "string") data.htmlContent = body.htmlContent;
  if (typeof body.capturesCredentials === "boolean") data.capturesCredentials = body.capturesCredentials;

  try {
    const updated = await prisma.landingPage.update({
      where: { id },
      data,
      include: { _count: { select: { campaigns: true } } },
    });
    return NextResponse.json(updated);
  } catch (e: unknown) {
    const code = typeof e === "object" && e && "code" in e ? String((e as { code?: string }).code) : "";
    if (code === "P2002") {
      return NextResponse.json({ error: "Slug already in use" }, { status: 409 });
    }
    throw e;
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;
  const { id } = await ctx.params;
  const existing = await owned(authResult.userId, id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  try {
    await prisma.landingPage.delete({ where: { id } });
  } catch (e: unknown) {
    const code = typeof e === "object" && e && "code" in e ? String((e as { code?: string }).code) : "";
    if (code === "P2003" || code === "P2014") {
      return NextResponse.json(
        { error: "Landing page is referenced by a campaign and cannot be deleted." },
        { status: 409 }
      );
    }
    throw e;
  }
  return NextResponse.json({ ok: true });
}
