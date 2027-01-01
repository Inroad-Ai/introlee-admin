import Link from "next/link";

import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { Facts, Pairs, When } from "@/app/(admin)/(panel)/_components/Values";
import { panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { words } from "@/app/(admin)/(panel)/_lib/format";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default async function OperationPage({
  params,
}: {
  params: Promise<{ operationId: string }>;
}) {
  const { operationId } = await params;
  const token = await requireToken();
  const path = `/operations/${encodeURIComponent(operationId)}`;
  try {
    const data = await panelGet(token, "/admin/panel/operations/{operation_id}", {
      path: { operation_id: operationId },
    });
    const newRun = typeof data.result?.new_run_id === "string" ? data.result.new_run_id : null;
    return (
      <>
        <PageHeader
          title={`${words(data.kind)} operation`}
          back={{ href: "/runs", label: "Runs" }}
          actions={
            <>
              <StatusBadge status={data.status} />
              {/* A plain link so the status is read again. */}
              <Button href={path} prefetch={false} size="sm" variant="quiet">
                Refresh
              </Button>
            </>
          }
        />
        <div className="space-y-6">
          {data.safe_error ? (
            <Notice tone="error" boxed>
              {data.safe_error}
            </Notice>
          ) : null}
          <Panel title="Status">
            <Facts
              rows={[
                ["Operation id", data.id],
                ["Target", `${words(data.target_type)} ${data.target_id}`],
                ["Progress", <Pairs key="progress" value={data.progress} />],
                [
                  "New run",
                  newRun ? (
                    <Link
                      key="run"
                      className="text-signal-teal hover:underline"
                      href={`/runs/${encodeURIComponent(newRun)}`}
                    >
                      Open the new run
                    </Link>
                  ) : null,
                ],
                ["Created", <When key="created" at={data.created_at} />],
                ["Started", <When key="started" at={data.started_at} />],
                ["Finished", <When key="finished" at={data.finished_at} />],
                ["Audit entry", data.audit_event_id],
              ]}
            />
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, path);
  }
}
