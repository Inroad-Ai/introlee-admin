import { redirect } from "next/navigation";

import { AgentStatus } from "@/app/(admin)/agent-observability/_components/AgentStatus";
import { AskAnswer } from "@/app/(admin)/agent-observability/_components/AskAnswer";
import { RunTimeline } from "@/app/(admin)/agent-observability/_components/RunTimeline";
import { readError } from "@/app/(admin)/agent-observability/read-error";
import { IdChip } from "@/components/composed/users/IdChip";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Timestamp } from "@/components/ui/Timestamp";
import { getAgentCalls, getAgentRun } from "@/app/(admin)/agent-observability/_lib/api";
import { featureLabel } from "@/app/(admin)/agent-observability/_lib/labels";
import { personHref, personTitle } from "@/app/(admin)/agent-observability/_lib/links";
import { getAdminSessionToken } from "@/lib/auth/session";
import { formatDuration } from "@/lib/format";

export default async function AgentRunPage({ params }: { params: Promise<{ jobId: string }> }) {
  const [{ jobId }, token] = await Promise.all([params, getAdminSessionToken()]);
  if (!token) redirect("/login");
  try {
    const tree = await getAgentRun(token, jobId);
    const { run } = tree;
    const details = await getAgentCalls(
      token,
      tree.calls.map((call) => call.id),
    );
    const who = run.user_email || run.user_name || "Person not recorded";
    return (
      <>
        <PageHeader
          back={
            run.user_id
              ? { href: personHref(run.user_id), label: personTitle(run.user_name, run.user_email) }
              : { href: "/agent-observability", label: "People" }
          }
          title={
            <span className="flex flex-wrap items-center gap-3">
              {featureLabel(run.kind)}
              <AgentStatus status={run.status} />
            </span>
          }
          description={
            <>
              {who} · <Timestamp value={run.started_at} /> · took {formatDuration(run.latency_ms)}
            </>
          }
        />
        <div className="space-y-6">
          <AskAnswer input={tree.input} output={tree.output} error={run.error} />
          <Panel flush title="What happened">
            <RunTimeline steps={tree.steps} calls={tree.calls} details={details} />
          </Panel>
          <p className="flex items-center gap-2 text-xs text-ink-faint">
            Run <IdChip value={run.id} />
          </p>
        </div>
      </>
    );
  } catch (error) {
    return readError(error, `/agent-observability/runs/${jobId}`);
  }
}
