import type { ReactNode } from "react";

import { Dash } from "@/components/ui/Table";
import { Timestamp } from "@/components/ui/Timestamp";

export function When({
  at,
  dateOnly = false,
}: {
  at: string | null | undefined;
  dateOnly?: boolean;
}) {
  return at ? <Timestamp value={at} dateOnly={dateOnly} /> : <Dash />;
}

/** Label and value pairs in a responsive grid. */
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-ink-faint">{label}</dt>
          <dd className="mt-0.5 break-words text-sm text-ink">{value ?? <Dash />}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Small objects of counts, shown as plain pairs. Never used for free text. */
export function Pairs({ value }: { value: Record<string, unknown> | null | undefined }) {
  const entries = Object.entries(value ?? {});
  if (entries.length === 0) return <Dash />;
  return (
    <span className="text-xs text-ink-muted">
      {entries.map(([key, item]) => `${key.replace(/_/g, " ")}: ${String(item)}`).join(" · ")}
    </span>
  );
}

export function Yes({ value }: { value: boolean | null | undefined }) {
  if (value === null || value === undefined) return <Dash />;
  return <span>{value ? "Yes" : "No"}</span>;
}
