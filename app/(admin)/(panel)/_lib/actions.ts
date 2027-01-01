"use server";

import { redirect } from "next/navigation";

import { permissionProblem } from "@/lib/api/admin";
import { panelActionPermission, returnPath } from "@/lib/panel-actions";

import { apiMessage, panelSend, requireToken } from "./api";

function back(target: string, key: "done" | "error" | "operation", value: string): never {
  redirect(returnPath(target, key, value));
}

function text(form: FormData, name: string): string | undefined {
  const value = form.get(name);
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/**
 * Every sensitive write in the panel posts here. The form names the API path
 * (only those in lib/panel-actions), the method and where to come back to.
 * Reason and case reference are always sent; the API refuses a write without
 * them and records both in the audit trail. Fields named `f_<name>` go into the body as `<name>`.
 */
export async function sendPanelAction(form: FormData): Promise<void> {
  const token = await requireToken();
  const path = text(form, "path") ?? "";
  const target = text(form, "back") ?? "/overview";
  const method = text(form, "method") === "PATCH" ? "PATCH" : "POST";
  const permission = panelActionPermission(method, path);
  if (!permission) back(target, "error", "This action is not available.");
  const problem = await permissionProblem(token, permission);
  if (problem) back(target, "error", problem);

  const body: Record<string, unknown> = {};
  const reason = text(form, "reason");
  const caseReference = text(form, "case_reference");
  if (form.has("reason") || form.has("case_reference")) {
    if (!reason || !caseReference) {
      back(target, "error", "Give a reason and a case reference.");
    }
    body.reason = reason;
    body.case_reference = caseReference;
    body.note = text(form, "note") ?? null;
  }
  for (const [key, value] of form.entries()) {
    if (!key.startsWith("f_") || typeof value !== "string") continue;
    const name = key.slice(2);
    if (value === "") body[name] = null;
    else if (/^-?\d+$/.test(value) && name === "hours") body[name] = Number(value);
    else body[name] = value;
  }

  const result = await panelSend(token, method, path, body);
  if (result.status >= 400) {
    back(target, "error", apiMessage(result.body, `Not done (status ${result.status}).`));
  }
  const response = (result.body ?? {}) as {
    id?: string;
    kind?: string;
    detail?: string;
    state?: string;
  };
  if (response.kind === "run_retry" && response.id) back(target, "operation", response.id);
  if (response.state) {
    back(
      target,
      "done",
      response.state === "queued" ? "Rebuild queued." : "A rebuild is already queued or running.",
    );
  }
  back(target, "done", response.detail ?? "Done.");
}
