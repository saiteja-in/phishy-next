import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getPublicOrigin } from "@/lib/public-origin";
import { resolveLandingUrl } from "@/lib/phishing-email-html";
import { applyTrackingClick } from "@/lib/recipient-promotion";

export async function GET(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const origin = getPublicOrigin();

  try {
    const recipient = await prisma.campaignRecipient.findUnique({
      where: { trackingToken: token },
      include: {
        campaign: {
          include: { landingPage: true },
        },
      },
    });

    if (!recipient) {
      return NextResponse.redirect(new URL("/", origin), 302);
    }

    const nextStatus = applyTrackingClick(recipient.status);
    if (nextStatus && nextStatus !== recipient.status) {
      await prisma.$transaction([
        prisma.campaignRecipient.update({
          where: { id: recipient.id },
          data: { status: nextStatus },
        }),
        prisma.campaignEvent.create({
          data: {
            recipientId: recipient.id,
            type: "clicked",
            metadata: {
              ua: req.headers.get("user-agent")?.slice(0, 500) ?? null,
            },
          },
        }),
      ]);
    }

    const destination = resolveLandingUrl(recipient.campaign.landingPage.redirectUrl, origin);
    return NextResponse.redirect(destination, 302);
  } catch {
    return NextResponse.redirect(new URL("/", origin), 302);
  }
}
