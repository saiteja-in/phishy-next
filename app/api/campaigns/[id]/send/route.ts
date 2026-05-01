import { NextResponse } from "next/server";
import { Resend } from "resend";
import prisma from "@/lib/prisma";
import { requireSessionUserId } from "@/lib/require-session";
import { getPublicOrigin, absoluteUrl } from "@/lib/public-origin";
import { applyTemplateVars, injectOpenPixel } from "@/lib/phishing-email-html";
import type { AttackType } from "@/generated/prisma/client";

/** Bulk sends can take a while — raise on hosts that support it (e.g. Vercel Pro). */
export const maxDuration = 120;
export const dynamic = "force-dynamic";

const EMAIL_ATTACK_TYPES: AttackType[] = ["phish", "ai_clone"];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const authResult = await requireSessionUserId();
  if ("response" in authResult) return authResult.response;

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "RESEND_API_KEY is not set. Add it to your environment to send mail." },
      { status: 503 }
    );
  }

  const { id: campaignId } = await ctx.params;

  let batchSize = 12;
  let delayMs = 120;
  let retryFailed = false;

  try {
    const body = await req.json().catch(() => ({}));
    if (typeof body.batchSize === "number" && body.batchSize >= 1 && body.batchSize <= 50) {
      batchSize = Math.floor(body.batchSize);
    }
    if (typeof body.delayMs === "number" && body.delayMs >= 0 && body.delayMs <= 5000) {
      delayMs = Math.floor(body.delayMs);
    }
    if (typeof body.retryFailed === "boolean") retryFailed = body.retryFailed;
  } catch {
    /* defaults */
  }

  const campaign = await prisma.campaign.findFirst({
    where: { id: campaignId, userId: authResult.userId },
    include: {
      template: true,
      landingPage: true,
      sendingProfile: true,
      recipients: {
        where: {
          status: retryFailed ? { in: ["pending", "failed"] } : "pending",
        },
        include: { target: true },
      },
    },
  });

  if (!campaign) {
    return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  }

  if (!EMAIL_ATTACK_TYPES.includes(campaign.type)) {
    return NextResponse.json(
      {
        error:
          "Bulk email sending is only enabled for email-style campaigns (phish or ai_clone).",
      },
      { status: 400 }
    );
  }

  const recipients = campaign.recipients;
  if (recipients.length === 0) {
    return NextResponse.json({
      ok: true,
      message: "No pending recipients to send.",
      total: 0,
      sent: 0,
      failed: 0,
      skipped: 0,
    });
  }

  const resend = new Resend(apiKey);
  const origin = getPublicOrigin();
  const from = `${campaign.sendingProfile.fromName} <${campaign.sendingProfile.fromEmail}>`;

  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  for (let i = 0; i < recipients.length; i += batchSize) {
    const chunk = recipients.slice(i, i + batchSize);

    await Promise.all(
      chunk.map(async (recipient) => {
        const target = recipient.target;
        const openUrl = absoluteUrl(`/api/t/o/${recipient.trackingToken}`);
        const clickUrl = absoluteUrl(`/api/t/c/${recipient.trackingToken}`);

        const vars = {
          firstName: target.firstName?.trim() || "there",
          lastName: target.lastName?.trim() || "",
          email: target.email,
          trackingUrl: clickUrl,
        };

        let html = applyTemplateVars(campaign.template.htmlBody, vars);
        html = injectOpenPixel(html, openUrl);
        const subject = applyTemplateVars(campaign.template.subject, vars);

        try {
          const { data, error } = await resend.emails.send({
            from,
            to: target.email,
            subject,
            html,
            replyTo: campaign.sendingProfile.replyTo?.trim() || undefined,
          });

          if (error) {
            failed++;
            errors.push(`${target.email}: ${error.message}`);
            await prisma.campaignRecipient.update({
              where: { id: recipient.id },
              data: {
                status: "failed",
                lastError: error.message.slice(0, 2000),
              },
            });
            return;
          }

          const messageId = data?.id ?? null;
          await prisma.$transaction([
            prisma.campaignRecipient.update({
              where: { id: recipient.id },
              data: {
                status: "sent",
                resendMessageId: messageId,
                sentAt: new Date(),
                lastError: null,
              },
            }),
            prisma.campaignEvent.create({
              data: {
                recipientId: recipient.id,
                type: "sent",
                metadata: { resendId: messageId, provider: "resend" },
              },
            }),
          ]);
          sent++;
        } catch (e: unknown) {
          failed++;
          const msg = e instanceof Error ? e.message : String(e);
          errors.push(`${target.email}: ${msg}`);
          await prisma.campaignRecipient.update({
            where: { id: recipient.id },
            data: {
              status: "failed",
              lastError: msg.slice(0, 2000),
            },
          });
        }
      })
    );

    if (i + batchSize < recipients.length && delayMs > 0) {
      await sleep(delayMs);
    }
  }

  return NextResponse.json({
    ok: true,
    total: recipients.length,
    sent,
    failed,
    skipped: 0,
    batchSize,
    delayMs,
    retryFailed,
    errors: errors.slice(0, 25),
  });
}
