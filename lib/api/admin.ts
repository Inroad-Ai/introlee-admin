import "server-only";

import { createAdminClient } from "@/lib/api/client";
import { can, type AdminPermission } from "@/lib/permissions";
import type { AdminMe } from "@/lib/types";

export type { AdminMe } from "@/lib/types";

export class AdminApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function throwApiError(status: number): never {
  throw new AdminApiError(status, "The admin service could not complete this request.");
}

export async function getAdminMe(token: string): Promise<AdminMe> {
  const { data, error, response } = await createAdminClient(token).GET("/admin/me", {
    cache: "no-store",
  });
  if (error || !data) {
    throw new AdminApiError(response.status, "The admin service did not accept this request.");
  }
  return data;
}

/** For Server Actions and route handlers, which anyone can call directly: why
 * this person may not go on, or null. The API checks again and has the last word. */
export async function permissionProblem(
  token: string,
  permission: AdminPermission,
): Promise<string | null> {
  try {
    const admin = await getAdminMe(token);
    return can(admin.permissions, permission) ? null : "Your role cannot do this.";
  } catch (error) {
    if (error instanceof AdminApiError && error.status === 401) {
      return "Your session has ended. Sign in again.";
    }
    return "The admin service did not answer. Try again in a moment.";
  }
}
