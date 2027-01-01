import type { ReactNode } from "react";

export function DetailList({
  columns = 2,
  children,
}: {
  columns?: 1 | 2 | 3;
  children: ReactNode;
}) {
  const grid = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3" }[columns];
  return <dl className={`grid gap-x-8 gap-y-4 ${grid}`}>{children}</dl>;
}

export function Detail({
  label,
  wide = false,
  children,
}: {
  label: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 ${wide ? "sm:col-span-full" : ""}`}>
      <dt className="text-xs text-ink-faint">{label}</dt>
      <dd className="mt-1 min-w-0 break-words text-sm text-ink">{children}</dd>
    </div>
  );
}
