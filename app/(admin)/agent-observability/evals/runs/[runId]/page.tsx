import Form from "next/form";
import { redirect } from "next/navigation";

import { AgentStatus } from "@/app/(admin)/agent-observability/_components/AgentStatus";
import { EvalCasesTable } from "@/app/(admin)/agent-observability/_components/EvalCasesTable";
import { PassRate } from "@/app/(admin)/agent-observability/_components/PassRate";
import { readError } from "@/app/(admin)/agent-observability/read-error";
import { EmptyReadState } from "@/components/composed/ReadState";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Select } from "@/components/ui/Select";
import { StatStrip } from "@/components/ui/Stat";
import { Timestamp } from "@/components/ui/Timestamp";
import { getEvalRun, getEvalRuns } from "@/app/(admin)/agent-observability/_lib/api";
import {
  EVALS,
  evalKindLabel,
  evalReportHref,
  evalRunName,
  providerLabel,
} from "@/app/(admin)/agent-observability/_lib/evals";
import { formatTokens } from "@/app/(admin)/agent-observability/_lib/format";
import { getAdminSessionToken } from "@/lib/auth/session";
import { formatDuration, formatNumber } from "@/lib/format";

export default async function AgentEvalRunPage({ params }: { params: Promise<{ runId: string }> }) {
  const [{ runId }, token] = await Promise.all([params, getAdminSessionToken()]);
  if (!token) redirect("/login");
  try {
    const { run, cases } = await getEvalRun(token, runId);
    const others = (await getEvalRuns(token, { kind: run.kind })).items.filter(
      (other) => other.id !== run.id,
    );
    return (
      <>
        <PageHeader
          back={{ href: EVALS, label: "Evals" }}
          title={
            <span className="flex flex-wrap items-center gap-3">
              {run.label || evalKindLabel(run.kind)}
              <AgentStatus status={run.status} />
            </span>
          }
          description={
            <>
              {evalKindLabel(run.kind)} · agent model {run.model || "not recorded"} ·{" "}
              {run.judge_model ? (
                <>
                  judged by {run.judge_model}
                  {run.judge_provider ? ` (${providerLabel(run.judge_provider)})` : null} ·{" "}
                </>
              ) : null}
              <Timestamp value={run.started_at} />
            </>
          }
          actions={
            <Button href={evalReportHref([run.id])} prefetch={false} variant="quiet" size="control">
              Download PDF
            </Button>
          }
        />
        <div className="space-y-6">
          <StatStrip
            label="Run totals"
            items={[
              {
                label: "Passed",
                value: <PassRate rate={run.pass_rate} passed={run.passed} cases={run.cases} />,
                hint: run.judge_tokens
                  ? `The judge used ${formatTokens(run.judge_tokens)} tokens`
                  : null,
              },
              {
                label: "Failed",
                value: formatNumber(run.failed),
                hint: run.not_scored
                  ? `${formatNumber(run.not_scored)} more could not be scored and are not counted`
                  : null,
              },
              { label: "Average time", value: formatDuration(run.avg_latency_ms) },
              { label: "Slowest", value: formatDuration(run.slowest_latency_ms) },
            ]}
          />
          {others.length > 0 ? (
            <Panel title="Compare with another run">
              <Form action={`${EVALS}/compare`} className="flex flex-wrap items-end gap-3">
                <input type="hidden" name="target" value={run.id} />
                <Field label="Earlier or other run" className="w-full sm:w-96">
                  <Select dense name="base" defaultValue={others[0].id}>
                    {others.map((other) => (
                      <option key={other.id} value={other.id}>
                        {evalRunName(other)}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Button type="submit" variant="quiet" size="control">
                  Compare
                </Button>
              </Form>
            </Panel>
          ) : null}
          <Panel flush title="Cases" description="Failed cases first.">
            {cases.length === 0 ? (
              <EmptyReadState
                resource="cases"
                title="No cases recorded"
                description="This run saved no cases."
              />
            ) : (
              <EvalCasesTable cases={cases} />
            )}
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return readError(error, `${EVALS}/runs/${runId}`);
  }
}
