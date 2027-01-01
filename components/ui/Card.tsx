import type { HTMLAttributes, ReactNode } from "react";

type Padding = "none" | "sm" | "md" | "lg";

const PADDINGS: Record<Padding, string> = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "section";
  padding?: Padding;
  children: ReactNode;
}

/** The shared soft-elevated surface. */
export function Card({
  as: Tag = "div",
  padding = "md",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <Tag
      className={`rounded-card bg-surface shadow-card ${PADDINGS[padding]} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
