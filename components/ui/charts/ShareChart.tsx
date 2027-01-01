"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, type TooltipProps } from "recharts";

import { formatCompact, formatNumber } from "@/lib/format";

import { CHART_COLOR, CHART_SURFACE, type ChartColor } from "./chart-theme";
import { ChartEmpty } from "./ChartEmpty";
import { Swatch } from "./ChartLegend";

export type ShareItem = { key: string; label: string; value: number; color: ChartColor };

/** A tiny share never reads as 0%, and a near-total one never as 100%. */
function shareText(value: number, total: number) {
  const percent = (value / total) * 100;
  if (percent < 1) return "<1%";
  if (percent > 99 && percent < 100) return ">99%";
  return `${Math.round(percent)}%`;
}

/** The parts of one total. Items with no value are left out, and every name,
 * share and figure is printed beside the ring. */
export function ShareChart({
  items,
  unit,
  emptyMessage,
}: {
  items: ShareItem[];
  unit: string;
  emptyMessage: string;
}) {
  const used = items.filter((item) => item.value > 0).sort((a, b) => b.value - a.value);
  const total = used.reduce((sum, item) => sum + item.value, 0);
  if (total === 0) return <ChartEmpty message={emptyMessage} />;
  const summary = used.map((item) => `${item.label}: ${shareText(item.value, total)}`).join(", ");

  return (
    <div className="flex flex-1 flex-col justify-center gap-6">
      <div className="relative mx-auto h-44 w-44" role="img" aria-label={`Shares. ${summary}.`}>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-sans-semibold tabular-nums tracking-heading text-ink">
            {formatCompact(total)}
          </span>
          <span className="text-xs text-ink-faint">{unit}</span>
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={used}
              dataKey="value"
              nameKey="label"
              innerRadius="76%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              stroke={CHART_SURFACE}
              strokeWidth={used.length > 1 ? 2 : 0}
              isAnimationActive={false}
            >
              {used.map((item) => (
                <Cell key={item.key} fill={CHART_COLOR[item.color]} />
              ))}
            </Pie>
            <Tooltip content={<ShareTooltip total={total} />} isAnimationActive={false} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="divide-y divide-line">
        {used.map((item) => (
          <li key={item.key} className="flex items-center gap-2.5 py-2.5 text-sm">
            <Swatch color={item.color} />
            <span className="min-w-0 flex-1 truncate text-ink">{item.label}</span>
            <span className="tabular-nums text-ink-muted">{formatNumber(item.value)}</span>
            <span className="w-12 text-right font-sans-semibold tabular-nums text-ink">
              {shareText(item.value, total)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ShareTooltip({
  active,
  payload,
  total,
}: TooltipProps<number, string> & { total: number }) {
  const item = payload?.[0]?.payload as ShareItem | undefined;
  if (!active || !item) return null;
  return (
    <div className="flex items-center gap-2 whitespace-nowrap rounded-nest bg-surface px-3 py-2.5 text-xs shadow-pop">
      <Swatch color={item.color} />
      <span className="text-ink-muted">{item.label}</span>
      <span className="font-sans-semibold tabular-nums text-ink">
        {formatNumber(item.value)} ({shareText(item.value, total)})
      </span>
    </div>
  );
}
