import { ActionForm } from "@/app/(admin)/(panel)/_components/ActionForm";
import { Flash } from "@/app/(admin)/(panel)/_components/Flash";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { When, Yes } from "@/app/(admin)/(panel)/_components/Values";
import { currentAdmin, panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { count, seconds, words } from "@/app/(admin)/(panel)/_lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { can } from "@/lib/permissions";

const PATH = "/health";

export default async function HealthPage({
  searchParams,
}: {
  searchParams: Promise<{ done?: string; error?: string }>;
}) {
  const search = await searchParams;
  const token = await requireToken();
  try {
    const [data, admin] = await Promise.all([
      panelGet(token, "/admin/panel/health"),
      currentAdmin(token),
    ]);
    const canRespond = can(admin.permissions, "intel.rebuild_feed");
    return (
      <>
        <PageHeader title="System health" description="Are services, workers and queues up?" />
        <div className="space-y-6">
          <Flash search={search} />
          {data.incidents.length > 0 ? (
            <Panel
              title="Open incidents"
              description="A service has been failing since the time shown. Take it so others know someone is on it."
            >
              <div className="space-y-4">
                {data.incidents.map((incident) => (
                  <div key={incident.service} className="space-y-2">
                    <p className="text-sm">
                      <strong>{words(incident.service.replace("inroad-", ""))}</strong>:{" "}
                      {incident.impact}
                    </p>
                    <p className="text-xs text-ink-muted">
                      First seen <When at={incident.first_observed} /> · last good{" "}
                      <When at={incident.last_good} /> · responder{" "}
                      {incident.responder ?? "nobody yet"}
                    </p>
                    {canRespond ? (
                      <ActionForm
                        path={`/admin/panel/health/incidents/${incident.service}/responder`}
                        back={PATH}
                        label="I am responding"
                      />
                    ) : null}
                  </div>
                ))}
              </div>
            </Panel>
          ) : null}
          <Panel
            flush
            title="Services"
            meta={
              <span className="text-xs text-ink-faint">
                Checked <When at={data.checked_at} />
              </span>
            }
          >
            <Table
              caption="Services"
              head={
                <>
                  <Th>Service</Th>
                  <Th>State</Th>
                  <Th align="right">Answer time</Th>
                  <Th>Depends on</Th>
                  <Th>Detail</Th>
                </>
              }
            >
              {data.services.map((service) => (
                <Tr key={service.service}>
                  <Td>{words(service.service.replace("inroad-", ""))}</Td>
                  <Td>
                    <StatusBadge status={service.state} />
                  </Td>
                  <Td numeric>{service.latency_ms === null ? "-" : `${service.latency_ms} ms`}</Td>
                  <Td muted>
                    {Object.entries(service.dependencies ?? {})
                      .map(([name, ok]) => `${name} ${ok ? "ok" : "down"}`)
                      .join(" · ") || "-"}
                  </Td>
                  <Td muted>{service.detail ?? "-"}</Td>
                </Tr>
              ))}
            </Table>
          </Panel>
          <Panel
            flush
            title="Queues"
            description={`${count(data.runs_waiting)} goal runs wait to start; the oldest has waited ${seconds(data.oldest_waiting_run_seconds)}.`}
          >
            <Table
              caption="Queues"
              head={
                <>
                  <Th>Service</Th>
                  <Th>Queue</Th>
                  <Th align="right">Waiting</Th>
                  <Th align="right">Oldest wait</Th>
                  <Th align="right">Running</Th>
                  <Th>Worker alive</Th>
                </>
              }
            >
              {data.queues.map((queue) => (
                <Tr key={`${queue.service}-${queue.queue}`}>
                  <Td>{words(queue.service.replace("inroad-", ""))}</Td>
                  <Td muted>{queue.queue}</Td>
                  <Td numeric>{count(queue.waiting)}</Td>
                  <Td numeric>{seconds(queue.oldest_waiting_seconds)}</Td>
                  <Td numeric>{count(queue.in_progress)}</Td>
                  <Td>
                    <Yes value={queue.worker_heartbeat} />
                  </Td>
                </Tr>
              ))}
            </Table>
          </Panel>
          <Panel
            flush
            title="Last success"
            description="When each kind of work last finished well."
          >
            <Table
              caption="Last success"
              head={
                <>
                  <Th>Work</Th>
                  <Th>Last success</Th>
                </>
              }
            >
              {data.last_good.map((item) => (
                <Tr key={item.key}>
                  <Td>{words(item.label)}</Td>
                  <Td>
                    <When at={item.at} />
                  </Td>
                </Tr>
              ))}
            </Table>
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, PATH);
  }
}
