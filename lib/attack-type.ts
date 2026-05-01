import type { AttackType } from "@/generated/prisma/client";

export function parseAttackType(input: unknown): AttackType {
  if (input === "ai-clone" || input === "ai_clone") return "ai_clone";
  if (input === "phish" || input === "smish" || input === "vish") return input;
  return "phish";
}

export function attackTypeToClient(t: AttackType): "phish" | "smish" | "vish" | "ai-clone" {
  return t === "ai_clone" ? "ai-clone" : t;
}
