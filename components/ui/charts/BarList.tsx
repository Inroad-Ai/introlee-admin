import type { ReactNode } from "react";

import { formatNumber } from "@/lib/format";

import { CHART_COLOR, type ChartColor } from "./chart-theme";

export type BarPart = { label: string; value: number; color: ChartColor };
export type BarItem = { key: string; label: string; detail?: ReactNode; parts: BarPart[] };

/** Named rows with a bar each. `compare` draws every bar against the largest
 * row; `share` fills each row with the parts of its own total. The figure is
 * printed on every row, and each part's figure is in its tooltip. */
export function BarList({
  label,
  items,
  scale = "compare",
  unit,
}: {
  label: string;
  items: BarItem[];
  scale?: "compare" | "share";
  /** One and many, such as ["run", "runs"]. */
  unit?: [string, string];
}) {
  const totals = items.map((item) => item.parts.reduce((sum, part) => sum + part.value, 0));
  const largest = Math.max(1, ...totals);
  return (
    <ul aria-label={label} className="space-y-4">
      {items.map((item, index) => {
        const total = totals[index];
        const width = scale === "share" ? 100 : (total / largest) * 100;
        const shown = item.parts.filter((part) => part.value > 0);
        return (
          <li key={item.key}>
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span className="min-w-0 text-ink">{item.label}</span>
              <span className="shrink-0 whitespace-nowrap font-sans-semibold tabular-nums text-ink">
                {formatNumber(total)}
                {unit ? (
                  <span className="font-sans-medium text-ink-faint">
                    {" "}
                    {unit[total === 1 ? 0 : 1]}
                  </span>
                ) : null}
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-raised">
              <div className="flex h-full min-w-1 gap-0.5" style={{ width: `${width}%` }}>
                {shown.map((part) => (
                  <span
                    key={part.label}
                    title={`${part.label}: ${formatNumber(part.value)}`}
                    className="h-full min-w-1 rounded-sm"
                    style={{
                      flexGrow: part.value,
                      flexBasis: 0,
                      background: CHART_COLOR[part.color],
                    }}
                  />
                ))}
              </div>
            </div>
            {item.detail ? <p className="mt-1.5 text-xs text-ink-faint">{item.detail}</p> : null}
          </li>
        );
      })}
    </ul>
  );
}
