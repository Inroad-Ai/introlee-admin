import { Eyebrow } from "@/components/ui/Eyebrow";
import { isRecord } from "@/app/(admin)/agent-observability/_lib/content";
import { humanize } from "@/lib/format";

import { ValueCards } from "./ValueCards";

const TEXT_KEYS = ["message", "text", "answer", "reply", "summary", "goal", "query", "content"];

/** The main sentence of a saved value, so a chat reads as a chat. */
function mainText(value: unknown): string | null {
  if (typeof value === "string") return value.trim() || null;
  if (!isRecord(value)) return null;
  for (const key of TEXT_KEYS) {
    const found = value[key];
    if (typeof found === "string" && found.trim()) return found.trim();
  }
  return null;
}

function Body({ value, empty }: { value: unknown; empty: string }) {
  const text = mainText(value);
  if (text)
    return <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{text}</p>;
  if (value === null || value === undefined)
    return <p className="text-sm text-ink-muted">{empty}</p>;
  return <ValueCards value={value} />;
}

/** The run in one glance: what was asked, what came back. */
export function AskAnswer({
  input,
  output,
  error,
}: {
  input: unknown;
  output: unknown;
  error?: string | null;
}) {
  return (
    <section aria-label="Asked and answer" className="grid gap-4 lg:grid-cols-2">
      <article className="rounded-card bg-surface p-5 shadow-card">
        <Eyebrow as="h2">Asked</Eyebrow>
        <div className="mt-3 rounded-nest bg-signal-amber-subtle p-4 text-ink">
          <Body value={input} empty="No question was recorded for this run." />
        </div>
      </article>
      <article className="rounded-card bg-surface p-5 shadow-card">
        <Eyebrow as="h2">Answer</Eyebrow>
        <div
          className={`mt-3 rounded-nest p-4 text-ink ${error ? "bg-error-subtle" : "bg-signal-teal-subtle"}`}
        >
          {error ? (
            <p className="mb-2 text-sm font-sans-semibold text-error">Failed: {humanize(error)}</p>
          ) : null}
          <Body value={output} empty={error ? "" : "No answer was recorded for this run."} />
        </div>
      </article>
    </section>
  );
}
