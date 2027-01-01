import { formatCompact, humanize } from "@/lib/format";

export function formatTokens(value: number | null | undefined): string {
  if (value === null || value === undefined) return "n/a";
  return formatCompact(value);
}

const STATUS: Record<string, { status: string; label: string }> = {
  done: { status: "completed", label: "Done" },
  ok: { status: "completed", label: "OK" },
  running: { status: "running", label: "Running" },
  failed: { status: "failed", label: "Failed" },
  skipped: { status: "cancelled", label: "Skipped" },
  error: { status: "error", label: "Error" },
  rate_limited: { status: "partial", label: "Rate limited" },
  key_rejected: { status: "failed", label: "Key refused" },
  invalid_output: { status: "partial", label: "Bad format" },
  not_configured: { status: "partial", label: "Not set up" },
  budget_exceeded: { status: "partial", label: "Over budget" },
};

/** Agent statuses mapped onto the console's shared status colours. */
export function statusView(status: string): { status: string; label: string } {
  return STATUS[status] ?? { status, label: humanize(status) };
}

/** Failed share as a whole percent, "0%" when nothing ran. */
export function failRate(failed: number, total: number): number {
  return total > 0 ? Math.round((failed / total) * 100) : 0;
}
