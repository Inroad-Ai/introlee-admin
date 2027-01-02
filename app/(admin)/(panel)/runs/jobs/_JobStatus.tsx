import { StatusBadge } from "@/components/ui/StatusBadge";

const STATES: Record<string, { status: string; label: string }> = {
  ok: { status: "healthy", label: "OK" },
  failed: { status: "failed", label: "Failed" },
  late: { status: "slow", label: "Late" },
  running: { status: "running", label: "Running" },
  off: { status: "cancelled", label: "Off" },
  not_running_here: { status: "waiting", label: "Not running here" },
  no_data: { status: "unknown", label: "No data" },
};

export function JobStatus({ status }: { status: string }) {
  const state = STATES[status] ?? STATES.no_data;
  return <StatusBadge {...state} />;
}
