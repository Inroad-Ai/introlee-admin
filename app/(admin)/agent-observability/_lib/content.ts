/**
 * Model input and output are stored as the provider library wrote them, so
 * every reader here is defensive: unknown shapes give empty results instead
 * of throwing.
 */

export type ChatRole = "system" | "person" | "model" | "tool" | "other";
export type ToolCall = { name: string; args: unknown };
export type ChatMessage = { role: ChatRole; text: string; toolCalls: ToolCall[]; name?: string };
export type OfferedTool = { name: string; description: string; params: string[] };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const ROLES: Record<string, ChatRole> = {
  system: "system",
  human: "person",
  user: "person",
  ai: "model",
  assistant: "model",
  AIMessageChunk: "model",
  tool: "tool",
  function: "tool",
};

/** LangChain content is a string or a list of parts; keep the text parts. */
export function contentText(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (isRecord(part) && typeof part.text === "string") return part.text;
        return "";
      })
      .filter(Boolean)
      .join("\n");
  }
  return "";
}

function toolCallsOf(data: Record<string, unknown>): ToolCall[] {
  const calls = Array.isArray(data.tool_calls) ? data.tool_calls : [];
  return calls.flatMap((call) =>
    isRecord(call) && typeof call.name === "string" ? [{ name: call.name, args: call.args }] : [],
  );
}

export function toMessage(value: unknown): ChatMessage | null {
  if (!isRecord(value)) return null;
  const type = typeof value.type === "string" ? value.type : "";
  const data = isRecord(value.data) ? value.data : value;
  const role = ROLES[type] ?? ROLES[String(data.role ?? "")] ?? "other";
  return {
    role,
    text: contentText(data.content),
    toolCalls: toolCallsOf(data),
    name: typeof data.name === "string" ? data.name : undefined,
  };
}

/** Saved input is a list of prompts, each a list of messages. */
export function toMessages(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) {
    const single = toMessage(value);
    return single ? [single] : [];
  }
  return value.flatMap((item) =>
    Array.isArray(item) ? toMessages(item) : [toMessage(item)].filter((m) => m !== null),
  ) as ChatMessage[];
}

export function offeredTools(value: unknown): OfferedTool[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((tool) => {
    if (!isRecord(tool)) return [];
    const fn = isRecord(tool.function) ? tool.function : tool;
    if (typeof fn.name !== "string") return [];
    const parameters = isRecord(fn.parameters) ? fn.parameters : {};
    const properties = isRecord(parameters.properties) ? parameters.properties : {};
    return [
      {
        name: fn.name,
        description: typeof fn.description === "string" ? fn.description : "",
        params: Object.keys(properties),
      },
    ];
  });
}

export function excerpt(text: string, length = 180): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > length ? `${flat.slice(0, length - 1)}…` : flat;
}

/** Short plain-text summary of any value, for run and step inputs. */
export function plainSummary(value: unknown, length = 220): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return excerpt(value, length);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    return excerpt(value.map((item) => plainSummary(item, 60)).join(" · "), length);
  }
  if (isRecord(value)) {
    for (const key of ["message", "text", "goal", "query", "content", "summary", "answer"]) {
      if (typeof value[key] === "string" && value[key])
        return excerpt(value[key] as string, length);
    }
    return excerpt(
      Object.entries(value)
        .slice(0, 4)
        .map(([key, item]) => `${key}: ${plainSummary(item, 40)}`)
        .join(" · "),
      length,
    );
  }
  return "";
}

export { isRecord };
