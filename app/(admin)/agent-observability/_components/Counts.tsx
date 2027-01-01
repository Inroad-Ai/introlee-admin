import { formatNumber } from "@/lib/format";

/** A failure count that only draws the eye when it is not zero. */
export function FailedCount({ value }: { value: number }) {
  if (value === 0) return <span className="text-ink-faint">0</span>;
  return <span className="font-sans-semibold text-error">{formatNumber(value)}</span>;
}
