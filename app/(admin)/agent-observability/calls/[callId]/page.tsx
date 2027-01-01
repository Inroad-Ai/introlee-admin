import { redirect } from "next/navigation";

import { AgentStatus } from "@/app/(admin)/agent-observability/_components/AgentStatus";
import { MessageCard } from "@/app/(admin)/agent-observability/_components/MessageCard";
import { ToolsOffered } from "@/app/(admin)/agent-observability/_components/ToolsOffered";
import { ValueCards } from "@/app/(admin)/agent-observability/_components/ValueCards";
import { readError } from "@/app/(admin)/agent-observability/read-error";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Timestamp } from "@/components/ui/Timestamp";
import { getAgentCall } from "@/app/(admin)/agent-observability/_lib/api";
import {
  offeredTools,
  toMessage,
  toMessages,
} from "@/app/(admin)/agent-observability/_lib/content";
import { formatTokens } from "@/app/(admin)/agent-observability/_lib/format";
import { whyLabel } from "@/app/(admin)/agent-observability/_lib/labels";
import { getAdminSessionToken } from "@/lib/auth/session";
import { formatDuration, humanize } from "@/lib/format";

export default async function AgentCallPage({ params }: { params: Promise<{ callId: string }> }) {
  const [{ callId }, token] = await Promise.all([params, getAdminSessionToken()]);
  if (!token) redirect("/login");
  try {
    const call = await getAgentCall(token, callId);
    const sent = toMessages(call.input);
    const reply = toMessage(call.output);
    const tools = offeredTools(call.tools);
    const used = new Set(reply?.toolCalls.map((tool) => tool.name) ?? []);
    const tokens =
      call.input_tokens !== null || call.output_tokens !== null
        ? `${formatTokens(call.input_tokens)} in · ${formatTokens(call.output_tokens)} out`
        : null;
    return (
      <>
        <PageHeader
          back={
            call.job_id
              ? { href: `/agent-observability/runs/${call.job_id}`, label: "Run" }
              : { href: "/agent-observability", label: "People" }
          }
          title={
            <span className="flex flex-wrap items-center gap-3">
              {humanize(call.agent ?? call.role ?? "AI call")}
              <AgentStatus status={call.status} />
            </span>
          }
          description={
            <>
              {[call.model, formatDuration(call.latency_ms), tokens, call.user_email]
                .filter(Boolean)
                .join(" · ")}{" "}
              · <Timestamp value={call.created_at} />
            </>
          }
        />
        <div className="space-y-6">
          {call.status !== "ok" ? (
            <p className="rounded-nest bg-error-subtle px-4 py-3 text-sm text-error">
              {whyLabel(call.status)}
              {call.error_class ? ` · ${humanize(call.error_class)}` : ""}
            </p>
          ) : null}
          <div className="grid gap-6 xl:grid-cols-2">
            <Panel title="Sent">
              {sent.length === 0 ? (
                <EmptyState>The input of this call was not saved.</EmptyState>
              ) : (
                <ol className="space-y-3">
                  {sent.map((message, index) => (
                    <li key={index}>
                      <MessageCard message={message} />
                    </li>
                  ))}
                </ol>
              )}
            </Panel>
            <Panel title="Got back">
              {reply ? (
                <MessageCard message={reply} title="Model" />
              ) : call.output !== null && call.output !== undefined ? (
                <ValueCards value={call.output} />
              ) : (
                <EmptyState>No answer was saved for this call.</EmptyState>
              )}
            </Panel>
          </div>
          <Panel title="Tools it could use">
            <ToolsOffered tools={tools} used={used} />
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return readError(error, `/agent-observability/calls/${callId}`);
  }
}
