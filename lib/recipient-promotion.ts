import type { RecipientStatus } from "@/generated/prisma/client";

const RANK: Record<RecipientStatus, number> = {
  pending: 0,
  failed: 1,
  sent: 2,
  opened: 3,
  clicked: 4,
  submitted: 5,
  reported: 6,
};

export function rankRecipientStatus(s: RecipientStatus): number {
  return RANK[s] ?? 0;
}

export function maxRecipientStatus(a: RecipientStatus, b: RecipientStatus): RecipientStatus {
  return rankRecipientStatus(a) >= rankRecipientStatus(b) ? a : b;
}

/** Returns null if the recipient should not advance (e.g. mail never marked sent). */
export function applyTrackingOpen(current: RecipientStatus): RecipientStatus | null {
  if (rankRecipientStatus(current) < rankRecipientStatus("sent")) return null;
  return maxRecipientStatus(current, "opened");
}

export function applyTrackingClick(current: RecipientStatus): RecipientStatus | null {
  if (rankRecipientStatus(current) < rankRecipientStatus("sent")) return null;
  return maxRecipientStatus(maxRecipientStatus(current, "opened"), "clicked");
}
