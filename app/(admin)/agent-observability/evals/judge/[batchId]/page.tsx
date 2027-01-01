import { notFound, redirect } from "next/navigation";

import { AgentStatus } from "@/app/(admin)/agent-observability/_components/AgentStatus";
import { AutoRefresh } from "@/app/(admin)/agent-observability/_components/AutoRefresh";
import { JudgeModelsTable } from "@/app/(admin)/agent-observability/_components/JudgeModelsTable";
import { JudgeTurnsTable } from "@/app/(admin)/agent-observability/_components/JudgeTurnsTable";
import { readError } from "@/app/(admin)/agent-observability/read-error";
import { RecordNotFound } from "@/components/composed/ReadState";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Timestamp } from "@/components/ui/Timestamp";
import { getEvalRun, getJudgeBatch } from "@/app/(admin)/agent-observability/_lib/api";
import {
  EVALS,
  UUID,
  evalBatchHref,
  evalReportHref,
  problemText,
} from "@/app/(admin)/agent-observability/_lib/evals";
import { AdminApiError } from "@/lib/api/admin";
import { getAdminSessionToken } from "@/lib/auth/session";
import { formatNumber } from "@/lib/format";

export default async function EvaluationPage({ params }: { params: Promise<{ batchId: string }> }) {
  const [{ batchId }, token] = await Promise.all([params, getAdminSessionToken()]);
  if (!token) redirect("/login");
  if (!UUID.test(batchId)) notFound();
  try {
    const batch = await getJudgeBatch(token, batchId);
    const running = batch.status === "running";
    const runIds = batch.judges.flatMap((judge) => (judge.run_id ? [judge.run_id] : []));
    // A run saved a moment ago may not be readable yet; the rest still shows.
    const details = running
      ? []
      : await Promise.all(runIds.map((id) => getEvalRun(token, id).catch(() => null)));
    const runs = details.filter((detail) => detail !== null);
    return (
      <>
        {running ? <AutoRefresh /> : null}
        <PageHeader
          back={{ href: EVALS, label: "Evals" }}
          title={
            <span className="flex flex-wrap items-center gap-3">
              Evaluation
              <AgentStatus status={batch.status} />
            </span>
          }
          description={
            <>
              Newest {formatNumber(batch.limit)} turns from the last {formatNumber(batch.days)} days
              · started <Timestamp value={batch.started_at} />
            </>
          }
          actions={
            !running && runIds.length > 0 ? (
              <Button href={evalReportHref(runIds)} prefetch={false} size="control">
                Download PDF report
              </Button>
            ) : null
          }
        />
        <div className="space-y-6">
          {running ? (
            <Notice tone="neutral" boxed>
              This page updates by itself. You can leave it, and the evaluation goes on.
            </Notice>
          ) : null}
          {batch.error ? <Notice boxed>{problemText(batch.error)}</Notice> : null}
          {runs.length < details.length ? (
            <Notice tone="neutral" boxed>
              Some results are saved but cannot be read yet. Reload the page in a moment.
            </Notice>
          ) : null}
          <Panel
            flush
            title="Models"
            description={
              batch.left_out > 0
                ? `${formatNumber(batch.left_out)} turns were left out, because a name could not be removed or a file was attached.`
                : "Every model scores the same turns."
            }
          >
            <JudgeModelsTable judges={batch.judges} turns={batch.turns ?? null} runs={runs} />
          </Panel>
          {runs.length > 1 ? (
            <Panel
              flush
              title="Turn by turn"
              description="What each model said about the same turn. Turns they disagree on come first."
            >
              <JudgeTurnsTable runs={runs} />
            </Panel>
          ) : null}
        </div>
      </>
    );
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 404) {
      return <RecordNotFound resource="evaluation" listHref={EVALS} />;
    }
    return readError(error, evalBatchHref(batchId));
  }
}
