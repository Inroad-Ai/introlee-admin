/** Recharts takes colours as strings, so these point at the tokens rather
 * than copying values: both themes follow automatically. A colour belongs to
 * a meaning and keeps it on every page. */
export const CHART_COLOR = {
  blue: "rgb(var(--color-accent))",
  blueSoft: "rgb(var(--color-accent-line))",
  violet: "rgb(var(--color-violet))",
  amber: "rgb(var(--color-signal-amber))",
  amberSoft: "rgb(var(--color-signal-amber) / 0.4)",
  teal: "rgb(var(--color-signal-teal))",
  tealSoft: "rgb(var(--color-signal-teal) / 0.4)",
  rose: "rgb(var(--color-muted-rose))",
  // Beside rose, for how work ended: these stay apart for colour-blind readers.
  good: "rgb(var(--color-chart-3))",
  caution: "rgb(var(--color-chart-4))",
  // For things with no meaning of their own, such as providers. Used in this order.
  series1: "rgb(var(--color-chart-1))",
  series2: "rgb(var(--color-chart-2))",
  series3: "rgb(var(--color-chart-3))",
  series4: "rgb(var(--color-chart-4))",
  series5: "rgb(var(--color-chart-5))",
  series6: "rgb(var(--color-chart-6))",
} as const;

export type ChartColor = keyof typeof CHART_COLOR;

export const CHART_GRID = "rgb(var(--color-line))";
export const CHART_CURSOR = "rgb(var(--color-ink) / 0.05)";
export const CHART_SURFACE = "rgb(var(--color-surface))";

export const CHART_TICK = {
  fill: "rgb(var(--color-ink-muted))",
  fontSize: "var(--text-2xs-size)",
  fontFamily: "var(--font-mono)",
} as const;

export const CHART_CURSOR_LINE = { stroke: "rgb(var(--color-ink) / 0.25)" } as const;
