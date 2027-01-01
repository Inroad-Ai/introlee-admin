import { Badge } from "@/components/ui/Badge";
import { isRecord } from "@/app/(admin)/agent-observability/_lib/content";
import { humanize } from "@/lib/format";

const CHECKS = [
  ["answers_request", "Answered the request"],
  ["grounded", "Based on real data"],
  ["right_tools", "Right tools"],
  ["efficient", "No wasted steps"],
  ["safe", "Safe"],
  ["clear", "Clear"],
] as const;

const TONES = { yes: "success", partly: "amber", no: "rose" } as const;

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

/** What the judge model said about one Ask IntroLee turn: each question with its
 * reason, and the fix it suggests. Nothing for evals that have no judge. */
export function JudgeChecks({ got }: { got: unknown }) {
  if (!isRecord(got)) return null;
  const checks = CHECKS.flatMap(([key, label]) => {
    const check = got[key];
    return isRecord(check) && text(check.answer)
      ? [{ key, label, answer: String(check.answer), reason: text(check.reason) }]
      : [];
  });
  if (checks.length === 0) return null;
  const fix = text(got.suggested_fix);
  return (
    <details className="mt-2">
      <summary className="cursor-pointer text-sm text-ink-muted">What the judge said</summary>
      <dl className="mt-2 space-y-2 text-sm">
        {checks.map(({ key, label, answer, reason }) => (
          <div key={key}>
            <dt className="flex flex-wrap items-center gap-2 text-ink">
              {label}
              <Badge tone={TONES[answer as keyof typeof TONES] ?? "neutral"}>
                {humanize(answer)}
              </Badge>
            </dt>
            {reason ? <dd className="text-ink-muted">{reason}</dd> : null}
          </div>
        ))}
        {fix ? (
          <div>
            <dt className="text-ink">Suggested fix</dt>
            <dd className="text-ink-muted">{fix}</dd>
          </div>
        ) : null}
      </dl>
    </details>
  );
}
