import Link from "next/link";

import { Notice } from "@/components/ui/Notice";

/** The result of the last action, carried in the URL by the action itself. */
export function Flash({
  search,
}: {
  search: { done?: string; error?: string; operation?: string };
}) {
  if (search.error) {
    return (
      <Notice tone="error" boxed>
        {search.error}
      </Notice>
    );
  }
  if (search.operation) {
    return (
      <Notice tone="success" boxed>
        Retry started.{" "}
        <Link className="underline" href={`/operations/${encodeURIComponent(search.operation)}`}>
          Follow the operation
        </Link>
      </Notice>
    );
  }
  if (search.done) {
    return (
      <Notice tone="success" boxed>
        {search.done}
      </Notice>
    );
  }
  return null;
}
