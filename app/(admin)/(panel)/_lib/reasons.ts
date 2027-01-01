import type { components } from "@/lib/api/schema";

export type AdminReason = components["schemas"]["AdminReason"];

export const REASONS: { value: AdminReason; label: string }[] = [
  { value: "support_request", label: "Support request" },
  { value: "bug_investigation", label: "Bug investigation" },
  { value: "abuse_or_fraud", label: "Abuse or fraud" },
  { value: "data_request", label: "Data request" },
  { value: "operations", label: "Operations" },
  { value: "security_incident", label: "Security incident" },
];

export const DAY_OPTIONS = ["7", "30", "90"] as const;

export function days(value: string | undefined, fallback: "7" | "30" | "90" = "30") {
  return (DAY_OPTIONS as readonly string[]).includes(value ?? "")
    ? (value as "7" | "30" | "90")
    : fallback;
}
