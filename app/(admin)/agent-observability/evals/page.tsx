import { redirect } from "next/navigation";

import { EvaluationPanel } from "@/app/(admin)/agent-observability/_components/EvaluationPanel";
import { EvalRunsTable } from "@/app/(admin)/agent-observability/_components/EvalRunsTable";
import { EvalTrendChart } from "@/app/(admin)/agent-observability/_components/EvalTrendChart";
import { SectionTabs } from "@/app/(admin)/agent-observability/_components/SectionTabs";
import { readError } from "@/app/(admin)/agent-observability/read-error";
import { CursorPager } from "@/components/composed/CursorPager";
import { FilterBar } from "@/components/composed/FilterBar";
import { EmptyReadState } from "@/components/composed/ReadState";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Select } from "@/components/ui/Select";
import { getEvalRuns, getEvalTrend } from "@/app/(admin)/agent-observability/_lib/api";
import {
  ASK_JUDGE,
  EVALS,
  evalKindLabel,
  evalReportHref,
} from "@/app/(admin)/agent-observability/_lib/evals";
import { getAdminSessionToken } from "@/lib/auth/session";

type EvalSearch = { kind?: string; cursor?: string; report?: string };

export default async function AgentEvalsPage({
  searchParams,
}: {
  searchParams: Promise<EvalSearch>;
}) {
  const { report, ...search } = await searchParams;
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  try {
    const [page, trend] = await Promise.all([
      getEvalRuns(token, search),
      getEvalTrend(token, search.kind),
    ]);
    return (
      <>
        <PageHeader
          title="Evals"
          description="How well the agents do: runs scored by a model you choose, and runs against fixed cases."
          actions={
            page.kinds.includes(ASK_JUDGE) ? (
              // A plain link: the router must not fetch the file ahead of a click.
              <Button href={evalReportHref()} prefetch={false} variant="quiet" size="control">
                Download report of all models
              </Button>
            ) : null
          }
        />
        <div className="space-y-6">
          <SectionTabs active={EVALS} />
          {report ? (
            <Notice boxed>The PDF report could not be made. Try again in a moment.</Notice>
          ) : null}
          <EvaluationPanel token={token} />
          <Panel
            title="Pass rate over time"
            description={
              search.kind
                ? `${evalKindLabel(search.kind)} runs in the last 90 days.`
                : "Every finished run in the last 90 days."
            }
          >
            <EvalTrendChart trend={trend} />
          </Panel>
          <Panel flush title="Runs">
            <FilterBar pathname={EVALS} search={search} labels={{ kind: "Eval" }}>
              <Field label="Eval" className="w-52">
                <Select dense name="kind" defaultValue={search.kind || ""}>
                  <option value="">Every eval</option>
                  {page.kinds.map((kind) => (
                    <option key={kind} value={kind}>
                      {evalKindLabel(kind)}
                    </option>
                  ))}
                </Select>
              </Field>
            </FilterBar>
            {page.items.length === 0 ? (
              <EmptyReadState
                resource="eval runs"
                title={search.kind ? "No runs of this eval" : "No eval runs yet"}
                description={
                  search.kind
                    ? "Pick another eval."
                    : "Run an evaluation above. Evals run by the agents service appear here too."
                }
                resetHref={search.kind ? EVALS : undefined}
              />
            ) : (
              <EvalRunsTable runs={page.items} />
            )}
            <CursorPager
              pathname={EVALS}
              search={search}
              nextCursor={page.next_cursor}
              count={page.items.length}
            />
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return readError(error, EVALS);
  }
}
