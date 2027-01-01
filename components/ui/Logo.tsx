/**
 * The Folded Road mark on a 64-unit grid: a ribbon of road folding upward.
 * app/icon.svg is the same artwork with literal colours, since a static
 * favicon can't reach the CSS custom properties.
 */
export function Logo({
  variant = "full",
  className = "",
}: {
  variant?: "mark" | "full";
  className?: string;
}) {
  const mark = (
    <svg
      viewBox="0 0 64 64"
      aria-hidden
      className={variant === "mark" ? `h-8 w-8 ${className}` : "h-8 w-8 shrink-0"}
    >
      <rect width="64" height="64" rx="14" className="fill-accent" />
      <g transform="translate(0 -3)" className="fill-on-amber">
        <path d="M11 41L25 33V45L11 53Z" />
        <path d="M25 33L39 41V53L25 45Z" opacity="0.6" />
        <path d="M39 41L53 17V29L39 53Z" />
      </g>
    </svg>
  );

  if (variant === "mark") return mark;

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {mark}
      <span className="font-display text-xl font-sans-bold leading-none tracking-heading text-ink">
        IntroLee
      </span>
    </span>
  );
}
