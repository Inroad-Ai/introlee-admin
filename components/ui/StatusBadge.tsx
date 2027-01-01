import { humanize } from "@/lib/format";

import { type BadgeTone } from "./Badge";

/** Every status the admin API returns, in one place, so "completed" is never
 * green on one page and amber on the next. Unknown values stay neutral. */
const TONES: Record<string, BadgeTone> = {
  active: "success",
  ok: "success",
  completed: "success",
  complete: "success",
  succeeded: "success",
  success: "success",
  connected: "success",
  valid: "success",
  verified: "success",
  healthy: "success",
  sent: "success",
  partial: "warning",
  degraded: "warning",
  unverified: "warning",
  refused: "warning",
  unread: "warning",
  paused: "warning",
  invalid: "rose",
  failed: "rose",
  error: "rose",
  down: "rose",
  disabled: "rose",
  missing: "rose",
  cancelled: "neutral",
  running: "violet",
  finished: "success",
  live: "success",
  held: "warning",
  slow: "warning",
  waiting: "neutral",
  queued: "neutral",
  pending: "neutral",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const tone = TONES[status.toLowerCase()] ?? "neutral";
  const dots: Record<BadgeTone, string> = {
    amber: "bg-warning",
    teal: "bg-violet",
    violet: "bg-violet",
    rose: "bg-muted-rose",
    neutral: "bg-ink-faint",
    success: "bg-success",
    warning: "bg-warning",
  };
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-[13px] text-ink-muted">
      <span aria-hidden className={`h-[7px] w-[7px] shrink-0 rounded-full ${dots[tone]}`} />
      {label ?? humanize(status)}
    </span>
  );
}
