import Link from "next/link";

import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { RunsTable } from "@/app/(admin)/(panel)/_components/RunsTable";
import { Facts, Pairs, When } from "@/app/(admin)/(panel)/_components/Values";
import { panelGet, requireToken, type Schemas } from "@/app/(admin)/(panel)/_lib/api";
import { count, words } from "@/app/(admin)/(panel)/_lib/format";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/StatusBadge";

/** A plain reading of the diagnostics: what stops this goal from matching. */
function reasons(data: Schemas["GoalDiagnostics"]): string[] {
  const out = data.missing_inputs.map((input) =>
    input.startsWith("goal is ")
      ? `The ${input}, so nothing new is searched.`
      : `Missing input: ${words(input)}.`,
  );
  for (const step of data.journey_trace) {
    if (step.state === "failed")
      out.push(`${step.label} failed${step.detail ? ` (${step.detail})` : ""}.`);
    if (step.state === "missing") out.push(`${step.label}: not ready yet.`);
    if (step.state === "not_started") out.push(`${step.label}: nothing has run yet.`);
  }
  const firstEmpty = data.journey_trace.find((step) => step.state === "empty");
  if (firstEmpty) out.push(`The first step with no results is "${firstEmpty.label}".`);
  return out;
}

function Stages({ stages }: { stages: Schemas["StageCount"][] }) {
  return stages.length ? (
    <ul className="space-y-1 text-sm">
      {stages.map((stage) => (
        <li key={stage.stage} className="flex justify-between gap-4">
          <span>{words(stage.stage)}</span>
          <span className="tabular-nums text-ink-muted">{count(stage.count)}</span>
        </li>
      ))}
    </ul>
  ) : (
    <EmptyState>Nothing yet.</EmptyState>
  );
}

export default async function GoalPage({
  params,
}: {
  params: Promise<{ userId: string; goalId: string }>;
}) {
  const { userId, goalId } = await params;
  const token = await requireToken();
  const userPath = `/users/${encodeURIComponent(userId)}`;
  try {
    const data = await panelGet(token, "/admin/panel/users/{user_id}/goals/{goal_id}/diagnostics", {
      path: { user_id: userId, goal_id: goalId },
    });
    const why = reasons(data);
    const runs = [data.last_attempt, data.last_success].filter((run) => run !== null);
    const unique = runs.filter(
      (run, index) => runs.findIndex((other) => other.id === run.id) === index,
    );
    return (
      <>
        <PageHeader
          title={data.goal.title}
          description={`${words(data.goal.journey)} goal`}
          back={{ href: `${userPath}?tab=goals`, label: "Goals" }}
          actions={<StatusBadge status={data.goal.status} />}
        />
        <div className="space-y-6">
          <Panel title="Why there may be no matches">
            {why.length ? (
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {why.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : (
              <EmptyState>Nothing is missing and every step has results.</EmptyState>
            )}
          </Panel>
          <Panel title="Readiness">
            <Facts
              rows={[
                ["Readiness", words(data.readiness)],
                ["Missing inputs", data.missing_inputs.map(words).join(", ") || "None"],
                ["Intent given", data.intent_keys.map(words).join(", ") || "None"],
                [
                  "Last attempt",
                  data.last_attempt ? (
                    <When key="attempt" at={data.last_attempt.created_at} />
                  ) : (
                    "Never"
                  ),
                ],
                [
                  "Last success",
                  data.last_success ? (
                    <When key="success" at={data.last_success.created_at} />
                  ) : (
                    "Never"
                  ),
                ],
              ]}
            />
          </Panel>
          <Panel title="Journey">
            <ol className="space-y-3">
              {data.journey_trace.map((step, index) => (
                <li key={step.key} className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="w-6 tabular-nums text-ink-faint">{index + 1}.</span>
                  <span className="font-sans-semibold text-ink">{step.label}</span>
                  <StatusBadge status={step.state} />
                  {step.detail ? <span className="text-ink-muted">{step.detail}</span> : null}
                  {step.at ? (
                    <span className="text-xs text-ink-faint">
                      <When at={step.at} />
                    </span>
                  ) : null}
                </li>
              ))}
            </ol>
          </Panel>
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Companies by stage">
              <Stages stages={data.company_stages} />
            </Panel>
            <Panel title="People by stage">
              <Stages stages={data.people_stages} />
            </Panel>
            <Panel title="Exclusions">
              {data.exclusions.length ? (
                <ul className="space-y-1 text-sm">
                  {data.exclusions.map((item) => (
                    <li key={item.kind}>
                      {words(item.kind)}: {count(item.count)}
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState>No companies excluded.</EmptyState>
              )}
            </Panel>
            <Panel title="Learning">
              <Facts
                rows={[
                  ["Ratings", count(data.learning.ratings_total)],
                  ["By value", <Pairs key="by" value={data.learning.ratings_by_value} />],
                  ["Negative", count(data.learning.negative_feedback)],
                  ["Not yet used", count(data.learning.unsynced_ratings)],
                ]}
              />
            </Panel>
          </div>
          {unique.length ? (
            <Panel flush title="Recent runs">
              <RunsTable runs={unique} />
            </Panel>
          ) : null}
          <p className="text-sm">
            <Link
              className="text-signal-teal hover:underline"
              href={`/runs?user_id=${encodeURIComponent(userId)}&goal_id=${encodeURIComponent(goalId)}`}
            >
              All runs for this goal
            </Link>
          </p>
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, userPath);
  }
}
