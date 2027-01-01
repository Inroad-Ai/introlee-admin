import { RunEvaluation } from "@/app/(admin)/agent-observability/_components/RunEvaluation";
import { getJudgeSetup } from "@/app/(admin)/agent-observability/_lib/api";
import { evalBatchHref } from "@/app/(admin)/agent-observability/_lib/evals";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/ui/Panel";
import { AdminApiError, getAdminMe } from "@/lib/api/admin";
import { can } from "@/lib/permissions";

const WHY_NOT: Record<string, string> = {
  production: "Evaluations are off in production, because they send people's chats to a provider.",
  recording_off: "Evaluations need the agent record, which is turned off here.",
};

/** The form that starts an evaluation, or one sentence on why it is not here. */
export async function EvaluationPanel({ token }: { token: string }) {
  const admin = await getAdminMe(token);
  return (
    <Panel
      title="Run an evaluation"
      description="A model you choose reads recent Ask IntroLee turns and scores each one."
    >
      {can(admin.permissions, "evals.run") ? (
        <Start token={token} />
      ) : (
        <EmptyState>Your role cannot start evaluations. Ask an owner if you need to.</EmptyState>
      )}
    </Panel>
  );
}

async function Start({ token }: { token: string }) {
  const setup = await getJudgeSetup(token).catch((error: unknown) => {
    // The runs below are still worth showing.
    if (error instanceof AdminApiError) return null;
    throw error;
  });
  if (!setup) {
    return <EmptyState>The form could not be loaded. Reload the page to try again.</EmptyState>;
  }
  if (!setup.available || setup.providers.length === 0) {
    return (
      <EmptyState>
        {WHY_NOT[setup.reason ?? ""] ?? "Evaluations cannot be run here right now."}
      </EmptyState>
    );
  }
  if (setup.running_batch) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <EmptyState>An evaluation is running. You can start another when it ends.</EmptyState>
        <Button href={evalBatchHref(setup.running_batch)} variant="quiet" size="control">
          See its progress
        </Button>
      </div>
    );
  }
  return <RunEvaluation providers={setup.providers} />;
}
