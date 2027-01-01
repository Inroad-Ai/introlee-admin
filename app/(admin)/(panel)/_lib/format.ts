/** Plain formatting for the panel: no locale surprises on the server. */

export function count(value: number | null | undefined): string {
  return value === null || value === undefined ? "-" : value.toLocaleString("en-US");
}

export function percent(value: number | null | undefined, digits = 0): string {
  return value === null || value === undefined ? "-" : `${(value * 100).toFixed(digits)}%`;
}

export function seconds(value: number | null | undefined): string {
  if (value === null || value === undefined) return "-";
  if (value < 60) return `${Math.round(value)} s`;
  if (value < 3600) return `${Math.round(value / 60)} min`;
  if (value < 86400) return `${(value / 3600).toFixed(1)} h`;
  return `${(value / 86400).toFixed(1)} d`;
}

export function millis(value: number | null | undefined): string {
  return value === null || value === undefined ? "-" : seconds(value / 1000);
}

export function words(value: string | null | undefined): string {
  if (!value) return "-";
  const text = value
    .replace(/^cron:/, "")
    .replace(/[_:.]+/g, " ")
    .trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function usd(value: number | null | undefined): string {
  return value === null || value === undefined ? "-" : `$${value.toFixed(2)}`;
}

export function short(id: string | null | undefined): string {
  return id ? id.slice(0, 8) : "-";
}
