import type { AdminPermission } from "@/lib/permissions";

const ID = "[A-Za-z0-9_-]+";

/** Every write a panel form may send, and the permission it needs. A path that
 * is not here is refused, so a changed form cannot reach another API route. */
const ACTIONS: [method: "POST" | "PATCH", path: RegExp, permission: AdminPermission][] = [
  ["POST", new RegExp(`^/admin/panel/users/${ID}/force-logout$`), "users.force_logout"],
  ["POST", new RegExp(`^/admin/panel/users/${ID}/disable$`), "users.disable"],
  ["POST", new RegExp(`^/admin/panel/users/${ID}/enable$`), "users.enable"],
  ["POST", new RegExp(`^/admin/panel/users/${ID}/mark-verified$`), "users.mark_verified"],
  ["POST", new RegExp(`^/admin/panel/runs/${ID}/retry$`), "runs.retry"],
  ["POST", /^\/admin\/panel\/outreach\/pauses$/, "outreach.pause"],
  ["POST", new RegExp(`^/admin/panel/outreach/pauses/${ID}/lift$`), "outreach.pause"],
  ["POST", /^\/admin\/panel\/intelligence\/rebuild$/, "intel.rebuild_feed"],
  ["POST", new RegExp(`^/admin/panel/health/incidents/${ID}/responder$`), "intel.rebuild_feed"],
  ["POST", /^\/admin\/panel\/staff$/, "admins.manage"],
  ["PATCH", new RegExp(`^/admin/panel/staff/${ID}$`), "admins.manage"],
  ["POST", new RegExp(`^/admin/panel/staff/${ID}/revoke-sessions$`), "admins.manage"],
];

export function panelActionPermission(method: string, path: string): AdminPermission | null {
  return ACTIONS.find(([m, pattern]) => m === method && pattern.test(path))?.[2] ?? null;
}

const LOCAL_PATH = /^\/(?!\/)[A-Za-z0-9_\-/.:%?=&+]*$/;

/** The page to return to with the result in its query. Only a path of this app
 * is accepted; anything else goes to the overview. */
export function returnPath(
  target: string,
  key: "done" | "error" | "operation",
  value: string,
): string {
  const url = new URL(LOCAL_PATH.test(target) ? target : "/overview", "http://panel.local");
  for (const old of ["done", "error", "operation"]) url.searchParams.delete(old);
  url.searchParams.set(key, value);
  // "/.//host" is cleaned up to "//host", which a browser reads as another site.
  return `${url.pathname.replace(/^\/{2,}/, "/")}?${url.searchParams.toString()}`;
}
