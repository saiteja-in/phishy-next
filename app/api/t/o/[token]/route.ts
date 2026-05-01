import { Buffer } from "node:buffer";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { applyTrackingOpen } from "@/lib/recipient-promotion";

/** 1×1 transparent GIF */
const PIXEL = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

export async function GET(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;

  try {
    const recipient = await prisma.campaignRecipient.findUnique({
      where: { trackingToken: token },
    });

    if (recipient) {
      const nextStatus = applyTrackingOpen(recipient.status);
      if (nextStatus && nextStatus !== recipient.status) {
        await prisma.$transaction([
          prisma.campaignRecipient.update({
            where: { id: recipient.id },
            data: { status: nextStatus },
          }),
          prisma.campaignEvent.create({
            data: {
              recipientId: recipient.id,
              type: "opened",
              metadata: {
                via: "pixel",
                ua: req.headers.get("user-agent")?.slice(0, 500) ?? null,
              },
            },
          }),
        ]);
      }
    }
  } catch {
    // Still return pixel — never leak errors to mail clients
  }

  return new NextResponse(PIXEL, {
    headers: {
      "Content-Type": "image/gif",
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      Pragma: "no-cache",
    },
  });
}
