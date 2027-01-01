import { CellLink } from "@/components/ui/Table";

/** Name when known, the email always, a muted note when neither was saved. */
export function Person({
  userId,
  name,
  email,
}: {
  userId?: string | null;
  name?: string | null;
  email?: string | null;
}) {
  const title = name?.trim() || email?.trim() || "Not recorded";
  // A person without a saved name or email must still open, so the link never
  // depends on them.
  const label = userId ? (
    <CellLink href={`/agent-observability/users/${userId}`}>{title}</CellLink>
  ) : (
    <span className={name?.trim() || email?.trim() ? "text-ink" : "text-ink-faint"}>{title}</span>
  );
  return (
    <span className="flex min-w-0 flex-col">
      <span className="truncate">{label}</span>
      {name?.trim() && email?.trim() ? (
        <span className="truncate text-xs text-ink-muted">{email}</span>
      ) : null}
    </span>
  );
}
