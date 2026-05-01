import type { RecipientStatus } from "@/generated/prisma/client";

export function funnelAggregates(statuses: RecipientStatus[]) {
  const targets = statuses.length;
  const sent = statuses.filter((s) => s !== "pending").length;
  const opened = statuses.filter((s) =>
    ["opened", "clicked", "submitted", "reported"].includes(s)
  ).length;
  const clicked = statuses.filter((s) =>
    ["clicked", "submitted", "reported"].includes(s)
  ).length;
  const submitted = statuses.filter((s) => s === "submitted").length;
  const reported = statuses.filter((s) => s === "reported").length;
  return { targets, sent, opened, clicked, submitted, reported };
}
