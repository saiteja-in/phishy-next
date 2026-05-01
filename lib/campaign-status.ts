import type { CampaignStatus } from "@/generated/prisma/client";

const ALLOWED: CampaignStatus[] = ["draft", "scheduled", "active", "paused", "completed"];

export function parseCampaignStatus(input: unknown): CampaignStatus | undefined {
  if (typeof input !== "string") return undefined;
  return ALLOWED.includes(input as CampaignStatus) ? (input as CampaignStatus) : undefined;
}
