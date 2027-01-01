import type { ReactNode } from "react";

/** Mono uppercase label above a heading or naming a group. */
export function Eyebrow({
  as: Tag = "p",
  className = "",
  children,
}: {
  as?: "p" | "span" | "h2" | "h3";
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag className={`utility-label inline-flex items-center gap-2.5 text-ink-muted ${className}`}>
      {children}
    </Tag>
  );
}
