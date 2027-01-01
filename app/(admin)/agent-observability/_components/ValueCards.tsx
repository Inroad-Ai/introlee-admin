import { Detail, DetailList } from "@/components/ui/DetailList";
import { EmptyState } from "@/components/ui/EmptyState";
import { isRecord } from "@/app/(admin)/agent-observability/_lib/content";
import { humanize } from "@/lib/format";

const MAX_ITEMS = 12;
const MAX_DEPTH = 3;

function Text({ value }: { value: string }) {
  // inroad-agents replaces secrets with "hidden" before saving; show that as a note.
  if (value === "hidden") return <p className="text-sm italic text-ink-faint">Hidden</p>;
  return <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{value}</p>;
}

/** Any saved value as readable fields and lists, never as raw JSON. Deep or
 * long values are cut, with a note saying how much was left out. */
export function ValueCards({ value, depth = 0 }: { value: unknown; depth?: number }) {
  if (value === null || value === undefined || value === "") {
    return <EmptyState>Nothing was saved.</EmptyState>;
  }
  if (typeof value === "string") return <Text value={value} />;
  if (typeof value === "number" || typeof value === "boolean")
    return <Text value={String(value)} />;
  if (depth >= MAX_DEPTH) return <EmptyState>More detail is nested here.</EmptyState>;

  if (Array.isArray(value)) {
    if (value.length === 0) return <EmptyState>An empty list.</EmptyState>;
    const shown = value.slice(0, MAX_ITEMS);
    return (
      <div className="space-y-2">
        <ol className="space-y-2">
          {shown.map((item, index) => (
            <li key={index} className="rounded-nest bg-surface-raised p-3">
              <ValueCards value={item} depth={depth + 1} />
            </li>
          ))}
        </ol>
        {value.length > shown.length ? (
          <EmptyState>{value.length - shown.length} more items not shown.</EmptyState>
        ) : null}
      </div>
    );
  }

  if (isRecord(value)) {
    const entries = Object.entries(value);
    if (entries.length === 0) return <EmptyState>No fields.</EmptyState>;
    const shown = entries.slice(0, MAX_ITEMS * 2);
    return (
      <div className="space-y-2">
        <DetailList columns={depth === 0 ? 2 : 1}>
          {shown.map(([key, item]) => (
            <Detail
              key={key}
              label={humanize(key)}
              wide={typeof item === "object" && item !== null}
            >
              <ValueCards value={item} depth={depth + 1} />
            </Detail>
          ))}
        </DetailList>
        {entries.length > shown.length ? (
          <EmptyState>{entries.length - shown.length} more fields not shown.</EmptyState>
        ) : null}
      </div>
    );
  }
  return <EmptyState>This value cannot be shown.</EmptyState>;
}
