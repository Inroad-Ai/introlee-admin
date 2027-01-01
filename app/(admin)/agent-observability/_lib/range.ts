/** The default window for totals: the last 30 days, as UTC dates. */
export function last30Days(now = new Date()): { from: string; to: string } {
  const start = new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000);
  return { from: start.toISOString().slice(0, 10), to: now.toISOString().slice(0, 10) };
}
