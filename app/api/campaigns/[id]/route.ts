import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSessionUserId } from "@/lib/require-session";
import { funnelAggregates } from "@/lib/campaign-metrics";
import { attackTypeToClient } from "@/lib/attack-type";
import { parseCampaignStatus } from "@/lib/campaign-status";
import type { CampaignStatus } from "@/generated/prisma/client";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;
  const { id } = await ctx.params;

  const campaign = await prisma.campaign.findFirst({
    where: { id, userId: authResult.userId },
    include: {
      template: { select: { id: true, name: true, subject: true } },
      group: { select: { id: true, name: true } },
      landingPage: { select: { id: true, name: true, slug: true } },
      sendingProfile: { select: { id: true, name: true, fromEmail: true } },
      recipients: {
        include: {
          target: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              department: true,
            },
          },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!campaign) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const statuses = campaign.recipients.map((r) => r.status);
  const aggregates = funnelAggregates(statuses);

  const recipients = campaign.recipients.map((r) => {
    const t = r.target;
    const display =
      [t.firstName, t.lastName].filter(Boolean).join(" ").trim() || t.email.split("@")[0];
    const dept = t.department ?? "—";

    const ts = r.updatedAt ?? r.sentAt ?? r.createdAt;
    const timestamp = ts.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    return {
      id: r.id,
      targetId: t.id,
      name: display,
      email: t.email,
      dept,
      status: r.status,
      timestamp,
    };
  });

  const recentEventsRaw = await prisma.campaignEvent.findMany({
    where: { recipient: { campaignId: id } },
    orderBy: { createdAt: "desc" },
    take: 40,
    include: {
      recipient: {
        include: {
          target: {
            select: { email: true, firstName: true, lastName: true },
          },
        },
      },
    },
  });

  const recentEvents = recentEventsRaw.map((e) => {
    const t = e.recipient.target;
    const label =
      [t.firstName, t.lastName].filter(Boolean).join(" ").trim() || t.email.split("@")[0];
    return {
      id: e.id,
      type: e.type,
      time: e.createdAt.toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }),
      target: label,
    };
  });

  return NextResponse.json({
    id: campaign.id,
    name: campaign.name,
    type: attackTypeToClient(campaign.type),
    status: campaign.status,
    launchDate: campaign.launchAt
      ? campaign.launchAt.toISOString().replace("T", " ").slice(0, 19) + " UTC"
      : "—",
    template: campaign.template,
    group: campaign.group,
    landingPage: campaign.landingPage,
    sendingProfile: campaign.sendingProfile,
    aggregates,
    recipients,
    recentEvents,
  });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;
  const { id } = await ctx.params;

  const existing = await prisma.campaign.findFirst({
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
    name?: string;
    status?: CampaignStatus;
    launchAt?: Date | null;
  } = {};

  if (typeof body.name === "string") data.name = body.name.trim();
  const st = parseCampaignStatus(body.status);
  if (st) data.status = st;
  if (body.launchAt === null) data.launchAt = null;
  else if (typeof body.launchAt === "string" && body.launchAt.trim()) {
    const d = new Date(body.launchAt);
    if (!Number.isNaN(d.getTime())) data.launchAt = d;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ ok: true });
  }

  await prisma.campaign.update({
    where: { id },
    data,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;
  const { id } = await ctx.params;

  const existing = await prisma.campaign.findFirst({
    where: { id, userId: authResult.userId },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.campaign.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
