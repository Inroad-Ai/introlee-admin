import "server-only";

import { redirect } from "next/navigation";

import { AdminApiError, getAdminMe, type AdminMe } from "@/lib/api/admin";
import type { components, paths } from "@/lib/api/schema";
import { adminFetch } from "@/lib/api/client";
import { getAdminSessionToken } from "@/lib/auth/session";
import { env } from "@/lib/env";

export type Schemas = components["schemas"];

type GetPath = {
  [P in keyof paths]: paths[P] extends { get: { responses: { 200: unknown } } } ? P : never;
}[keyof paths];
type GetData<P extends GetPath> = paths[P] extends {
  get: { responses: { 200: { content: { "application/json": infer T } } } };
}
  ? T
  : never;

type Query = Record<string, string | number | undefined | null>;

/** The signed-in admin's token, or the login page. */
export async function requireToken(): Promise<string> {
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  return token;
}

export async function currentAdmin(token: string): Promise<AdminMe> {
  return getAdminMe(token);
}

function fill(path: string, params: Record<string, string>): string {
  return path.replace(/\{(\w+)\}/g, (_, key: string) => encodeURIComponent(params[key] ?? ""));
}

/** One GET against the admin panel API. Every read of a person's data is
 * audited by the API, so pages never cache it. */
export async function panelGet<P extends GetPath>(
  token: string,
  path: P,
  options: { path?: Record<string, string>; query?: Query } = {},
): Promise<GetData<P>> {
  const url = new URL(fill(path, options.path ?? {}), env.INROAD_ADMIN_API_URL);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      url.searchParams.set(key, String(value).trim());
    }
  }
  const response = await adminFetch(url, { headers: { authorization: `Bearer ${token}` } });
  if (!response.ok) {
    throw new AdminApiError(response.status, "The admin service could not complete this request.");
  }
  return (await response.json()) as GetData<P>;
}

const NO_ANSWER =
  "The admin service did not answer. Check whether the change was made before you try again.";

/** A write. Returns the parsed body and status and never throws, so the caller
 * can show the API's own message. */
export async function panelSend(
  token: string,
  method: "POST" | "PATCH",
  path: string,
  body: unknown,
): Promise<{ status: number; body: unknown }> {
  let response: Response;
  try {
    response = await adminFetch(new URL(path, env.INROAD_ADMIN_API_URL), {
      method,
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    // No answer does not mean nothing happened: the API may have done it.
    return { status: 503, body: { detail: NO_ANSWER } };
  }
  // An error page from a proxy has no JSON; the status alone is enough then.
  const parsed: unknown = await response.json().catch(() => null);
  return { status: response.status, body: parsed };
}

export function apiMessage(body: unknown, fallback: string): string {
  if (body && typeof body === "object") {
    const record = body as { detail?: unknown; error?: { message?: unknown } };
    if (typeof record.error?.message === "string") return record.error.message;
    if (typeof record.detail === "string") return record.detail;
  }
  return fallback;
}
