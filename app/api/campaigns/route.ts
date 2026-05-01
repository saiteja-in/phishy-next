import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireSessionUserId } from "@/lib/require-session";
import { funnelAggregates } from "@/lib/campaign-metrics";
import { parseAttackType, attackTypeToClient } from "@/lib/attack-type";
import { parseCampaignStatus } from "@/lib/campaign-status";

export async function GET() {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;

  const campaigns = await prisma.campaign.findMany({
    where: { userId: authResult.userId },
    orderBy: { updatedAt: "desc" },
    include: {
      recipients: { select: { status: true } },
    },
  });

  const payload = campaigns.map((c) => {
    const agg = funnelAggregates(c.recipients.map((r) => r.status));
    const clickRate = agg.sent > 0 ? (agg.clicked / agg.sent) * 100 : null;
    return {
      id: c.id,
      name: c.name,
      type: attackTypeToClient(c.type),
      status: c.status,
      createdAt: c.createdAt.toISOString(),
      launchDate: c.launchAt ? c.launchAt.toISOString().slice(0, 10) : "",
      ...agg,
      clickRate,
    };
  });

  return NextResponse.json(payload);
}

export async function POST(req: Request) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;
  const userId = authResult.userId;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const templateId = typeof body.templateId === "string" ? body.templateId : "";
  const groupId = typeof body.groupId === "string" ? body.groupId : "";
  const landingPageId = typeof body.landingPageId === "string" ? body.landingPageId : "";
  const sendingProfileId = typeof body.sendingProfileId === "string" ? body.sendingProfileId : "";

  if (!name || !templateId || !groupId || !landingPageId || !sendingProfileId) {
    return NextResponse.json(
      { error: "name, templateId, groupId, landingPageId, and sendingProfileId are required" },
      { status: 400 }
    );
  }

  const type = parseAttackType(body.type);
  const status = parseCampaignStatus(body.status) ?? "draft";

  let launchAt: Date | null = null;
  if (typeof body.launchAt === "string" && body.launchAt.trim()) {
    const d = new Date(body.launchAt);
    if (!Number.isNaN(d.getTime())) launchAt = d;
  }

  const [template, group, landingPage, profile] = await Promise.all([
    prisma.emailTemplate.findFirst({ where: { id: templateId, userId } }),
    prisma.targetGroup.findFirst({ where: { id: groupId, userId } }),
    prisma.landingPage.findFirst({ where: { id: landingPageId, userId } }),
    prisma.sendingProfile.findFirst({ where: { id: sendingProfileId, userId } }),
  ]);

  if (!template || !group || !landingPage || !profile) {
    return NextResponse.json({ error: "Invalid template, group, landing page, or sending profile" }, { status: 400 });
  }

  const targets = await prisma.target.findMany({
    where: { groupId, userId },
    select: { id: true },
  });

  if (targets.length === 0) {
    return NextResponse.json({ error: "Selected group has no targets. Add emails first." }, { status: 400 });
  }

  const campaign = await prisma.$transaction(async (tx) => {
    const c = await tx.campaign.create({
      data: {
        userId,
        name,
        type,
        status,
        templateId,
        groupId,
        landingPageId,
        sendingProfileId,
        launchAt,
      },
    });
    await tx.campaignRecipient.createMany({
      data: targets.map((t) => ({
        campaignId: c.id,
        targetId: t.id,
      })),
    });
    return c;
  });

  const full = await prisma.campaign.findFirst({
    where: { id: campaign.id, userId },
    include: {
      recipients: { select: { status: true } },
    },
  });

  if (!full) {
    return NextResponse.json({ error: "Failed to load campaign" }, { status: 500 });
  }

  const agg = funnelAggregates(full.recipients.map((r) => r.status));
  const clickRate = agg.sent > 0 ? (agg.clicked / agg.sent) * 100 : null;

  return NextResponse.json(
    {
      id: full.id,
      name: full.name,
      type: attackTypeToClient(full.type),
      status: full.status,
      createdAt: full.createdAt.toISOString(),
      launchDate: full.launchAt ? full.launchAt.toISOString().slice(0, 10) : "",
      ...agg,
      clickRate,
    },
    { status: 201 }
  );
}
