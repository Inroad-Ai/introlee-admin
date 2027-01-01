import { Eyebrow } from "@/components/ui/Eyebrow";
import type { ChatMessage, ChatRole } from "@/app/(admin)/agent-observability/_lib/content";

import { ValueCards } from "./ValueCards";

const ROLE: Record<ChatRole, { label: string; box: string }> = {
  person: { label: "Person", box: "bg-signal-amber-subtle" },
  model: { label: "Model", box: "bg-signal-teal-subtle" },
  system: { label: "Instructions", box: "bg-surface-raised" },
  tool: { label: "Tool result", box: "bg-surface-raised" },
  other: { label: "Message", box: "bg-surface-raised" },
};

function Content({ message }: { message: ChatMessage }) {
  return (
    <>
      {message.text ? (
        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink">
          {message.text}
        </p>
      ) : null}
      {message.toolCalls.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {message.toolCalls.map((call, index) => (
            <li key={`${call.name}-${index}`} className="rounded-nest bg-surface p-3">
              <p className="text-sm font-sans-semibold text-ink">Uses tool: {call.name}</p>
              <div className="mt-2">
                <ValueCards value={call.args} depth={1} />
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {!message.text && message.toolCalls.length === 0 ? (
        <p className="mt-2 text-sm text-ink-muted">No text in this message.</p>
      ) : null}
    </>
  );
}

/** One message. Instructions and tool results start folded: they are long and
 * rarely what you are looking for. */
export function MessageCard({ message, title }: { message: ChatMessage; title?: string }) {
  const role = ROLE[message.role];
  const heading = `${title ?? role.label}${message.name ? ` · ${message.name}` : ""}`;
  if (message.role === "system" || message.role === "tool") {
    return (
      <details className={`group rounded-nest p-4 ${role.box}`}>
        <summary className="cursor-pointer list-none">
          <Eyebrow as="h3">
            {heading} <span className="normal-case text-ink-faint">· show</span>
          </Eyebrow>
        </summary>
        <Content message={message} />
      </details>
    );
  }
  return (
    <article className={`rounded-nest p-4 ${role.box}`}>
      <Eyebrow as="h3">{heading}</Eyebrow>
      <Content message={message} />
    </article>
  );
}
