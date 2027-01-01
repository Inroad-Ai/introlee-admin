const MONOGRAM_FILLS = [
  "bg-monogram-1",
  "bg-monogram-2",
  "bg-monogram-3",
  "bg-monogram-4",
  "bg-monogram-5",
  "bg-monogram-6",
] as const;

/** Same name, same colour, on every page and every visit. */
function monogramFill(seed: string): string {
  let hash = 0;
  for (const char of seed) hash = (hash + char.charCodeAt(0)) % MONOGRAM_FILLS.length;
  return MONOGRAM_FILLS[hash];
}

function initialsOf(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

/** A person's initials on their monogram colour. Decorative: the name always
 * sits next to it in text. */
export function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className={`relative inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full font-display text-xs font-sans-semibold tracking-heading text-chalk shadow-nest before:absolute before:inset-0 before:bg-gradient-to-br before:from-chalk/20 before:to-transparent ${monogramFill(name)}`}
    >
      <span className="relative">{initialsOf(name) || "?"}</span>
    </span>
  );
}
