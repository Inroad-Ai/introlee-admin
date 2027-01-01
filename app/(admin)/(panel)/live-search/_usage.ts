import type { Sourcing } from "@/app/(admin)/(panel)/sources/_types";
import type { BadgeTone } from "@/components/ui/Badge";
import type { ChartColor } from "@/components/ui/charts/chart-theme";
import type { TimePoint } from "@/components/ui/charts/TimeChart";

export type Provider = NonNullable<Sourcing["web_providers"]>[number];

export const RANGES = ["7", "30"] as const;
export type Range = (typeof RANGES)[number];

/** Each provider keeps its colour whatever the range or its rank. */
const COLORS: Record<string, ChartColor> = {
  olostep: "series1",
  firecrawl: "series2",
  keenable: "series3",
  tinyfish: "series4",
  tavily: "series5",
};

export const colorOf = (name: string): ChartColor => COLORS[name] ?? "series6";

/** Calls answered per provider and per UTC day, for the last `range` days. */
export function usageIn(data: Sourcing, range: Range) {
  const end = new Date(data.checked_at ?? Date.now());
  const today = end.toISOString().slice(0, 10);
  // A sourcing service without daily history still reports today's counts.
  const rows =
    data.web_usage ??
    (data.web_providers ?? []).map((provider) => ({
      day: today,
      name: provider.name,
      answered: provider.answered_today,
    }));
  const points: TimePoint[] = [];
  const totals: Record<string, number> = {};
  for (let back = Number(range) - 1; back >= 0; back -= 1) {
    const day = new Date(end.getTime() - back * 86_400_000).toISOString().slice(0, 10);
    const point: TimePoint = { bucket: day, label: day.slice(5) };
    for (const row of rows) {
      if (row.day !== day || row.answered <= 0) continue;
      point[row.name] = row.answered;
      totals[row.name] = (totals[row.name] ?? 0) + row.answered;
    }
    points.push(point);
  }
  return { points, totals, hasHistory: data.web_usage !== undefined };
}

/** One plain answer to "can this provider be used right now?". */
export function providerState(row: Provider): { label: string; tone: BadgeTone } {
  if (!row.in_search_order && !row.in_read_order) return { label: "Turned off", tone: "neutral" };
  if (row.keys === 0) return { label: "No key", tone: "neutral" };
  if (row.breaker_open) return { label: "Paused", tone: "warning" };
  if (row.keys_out_of_credits + row.keys_refused >= row.keys) {
    return row.keys_out_of_credits > 0
      ? { label: "Out of credits", tone: "rose" }
      : { label: "Key refused", tone: "rose" };
  }
  return { label: "Ready", tone: "success" };
}
