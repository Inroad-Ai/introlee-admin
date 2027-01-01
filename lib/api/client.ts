import "server-only";

import createClient from "openapi-fetch";

import { env } from "@/lib/env";
import type { paths } from "@/lib/api/schema";

/** Longer than the admin API's own 35 second limit for reading the agent
 * record, so its answer arrives before we give up. */
const TIMEOUT_MS = 45_000;

/** Every call to the admin API: never cached, and never waits forever. */
export function adminFetch(
  input: string | URL | Request,
  init: RequestInit = {},
  timeoutMs = TIMEOUT_MS,
): Promise<Response> {
  return fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(timeoutMs) });
}

export function createAdminClient(token: string) {
  return createClient<paths>({
    baseUrl: env.INROAD_ADMIN_API_URL,
    headers: { authorization: `Bearer ${token}` },
    fetch: (request) => adminFetch(request),
  });
}
