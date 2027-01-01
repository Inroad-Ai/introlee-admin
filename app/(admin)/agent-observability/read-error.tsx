import { notFound, redirect } from "next/navigation";

import {
  AccessDenied,
  AgentRecordOff,
  AgentRecordUnavailable,
  InvalidFilter,
  ServiceUnavailable,
} from "@/components/composed/ReadState";
import { AdminApiError } from "@/lib/api/admin";

/** One answer per API failure, shared by every agent observability page.
 * Anything unexpected is rethrown to the route's error boundary. */
export function readError(error: unknown, retryHref: string) {
  if (!(error instanceof AdminApiError)) throw error;
  if (error.status === 401) redirect("/login");
  if (error.status === 403) return <AccessDenied />;
  if (error.status === 404) notFound();
  if (error.status === 422) return <InvalidFilter resetHref={retryHref} />;
  if (error.status === 501) return <AgentRecordOff />;
  if (error.status === 504) return <AgentRecordUnavailable retryHref={retryHref} />;
  if (error.status === 502 || error.status === 503) {
    return <ServiceUnavailable service="Agents" retryHref={retryHref} />;
  }
  throw error;
}
