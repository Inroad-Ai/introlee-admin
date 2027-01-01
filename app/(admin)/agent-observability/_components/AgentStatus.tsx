import { StatusBadge } from "@/components/ui/StatusBadge";
import { statusView } from "@/app/(admin)/agent-observability/_lib/format";

export function AgentStatus({ status }: { status: string }) {
  const view = statusView(status);
  return <StatusBadge status={view.status} label={view.label} />;
}
