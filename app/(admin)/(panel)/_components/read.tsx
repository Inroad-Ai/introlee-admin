import { notFound, redirect } from "next/navigation";

import { AccessDenied, InvalidFilter, ServiceUnavailable } from "@/components/composed/ReadState";
import { AdminApiError } from "@/lib/api/admin";

/** One answer per API failure for every panel page. */
export function panelError(error: unknown, retryHref: string) {
  if (!(error instanceof AdminApiError)) throw error;
  if (error.status === 401) redirect("/login");
  if (error.status === 403) return <AccessDenied />;
  if (error.status === 404) notFound();
  if (error.status === 422) return <InvalidFilter resetHref={retryHref} />;
  if (error.status === 502 || error.status === 503) {
    return <ServiceUnavailable service="Admin API" retryHref={retryHref} />;
  }
  throw error;
}
