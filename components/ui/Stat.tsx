import Link from "next/link";
import type { ReactNode } from "react";

import { Badge } from "./Badge";
import { Card } from "./Card";

export type StatDelta = {
  percent: number | null | undefined;
  /** For latency and the like, where a rise is bad news. */
  lowerIsBetter?: boolean;
};

export type StatItem = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  delta?: StatDelta;
  href?: string;
};

const COLUMNS = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "grid-cols-2 xl:grid-cols-4",
} as const;

export function Delta({ percent, lowerIsBetter = false }: StatDelta) {
  if (percent === null || percent === undefined) return <Badge>No prior data</Badge>;
  if (percent === 0) return <Badge>No change</Badge>;
  const better = percent > 0 !== lowerIsBetter;
  return (
    <Badge tone={better ? "success" : "rose"}>
      {percent > 0 ? "▲" : "▼"} {Math.abs(percent).toFixed(1)}%
    </Badge>
  );
}

/** Figures that belong together share one card and one baseline, split by
 * hairlines. Row count must fill the grid: 2, 3, 4 or 8 items. */
export function StatStrip({
  label,
  items,
  columns = 4,
}: {
  label: string;
  items: StatItem[];
  columns?: keyof typeof COLUMNS;
}) {
  return (
    <Card as="section" padding="none" aria-label={label} className="overflow-hidden">
      <dl className={`grid gap-px bg-line ${COLUMNS[columns]}`}>
        {items.map((item) => (
          <div
            key={item.label}
            className="relative flex min-w-0 flex-col bg-surface p-5 transition-colors duration-fast has-[a:hover]:bg-surface-raised"
          >
            <dt className="text-sm text-ink-muted">
              {item.href ? (
                <Link href={item.href} className="after:absolute after:inset-0">
                  {item.label}
                </Link>
              ) : (
                item.label
              )}
            </dt>
            <dd className="mt-2 flex flex-1 flex-col justify-between gap-3">
              <span className="block break-words text-3xl font-sans-semibold tabular-nums tracking-heading text-ink">
                {item.value}
              </span>
              {item.delta || item.hint ? (
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-faint">
                  {item.delta ? <Delta {...item.delta} /> : null}
                  {item.hint}
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

/** Independent overview tiles, using the same metric type as the stat strip. */
export function StatTiles({
  label,
  items,
}: {
  label: string;
  items: (StatItem & { trend?: number[] })[];
}) {
  return (
    <section aria-label={label} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const trend = item.trend ?? [];
        const max = Math.max(1, ...trend);
        const points = trend
          .map(
            (value, index) =>
              `${(index / Math.max(1, trend.length - 1)) * 240},${36 - (value / max) * 32}`,
          )
          .join(" ");
        return (
          <Card
            key={item.label}
            padding="none"
            className="relative flex min-w-0 flex-col px-5 py-4"
          >
            <p className="text-sm text-ink-muted">
              {item.href ? (
                <Link href={item.href} className="after:absolute after:inset-0">
                  {item.label}
                </Link>
              ) : (
                item.label
              )}
            </p>
            <p className="mt-2 text-3xl font-sans-semibold tabular-nums tracking-heading">
              {item.value}
            </p>
            {item.hint ? <p className="mt-2 text-xs text-ink-faint">{item.hint}</p> : null}
            {trend.length > 1 ? (
              <svg
                aria-hidden
                viewBox="0 0 240 40"
                preserveAspectRatio="none"
                className="mt-3 h-10 w-full text-accent"
              >
                <polygon points={`0,40 ${points} 240,40`} fill="currentColor" opacity="0.08" />
                <polyline
                  points={points}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            ) : null}
          </Card>
        );
      })}
    </section>
  );
}
