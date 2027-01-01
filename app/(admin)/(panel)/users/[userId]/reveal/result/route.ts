import { NextResponse, type NextRequest } from "next/server";

import { apiMessage, panelSend, requireToken, type Schemas } from "@/app/(admin)/(panel)/_lib/api";
import { permissionProblem } from "@/lib/api/admin";
import { env } from "@/lib/env";
import { isSameOriginPost } from "@/lib/request-origin";

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ESCAPES[char]!);
}

/** Answers with the identity in the response body only: it never goes into a
 * URL, the router cache or browser storage. The API records the reveal. */
export async function POST(request: NextRequest, context: { params: Promise<{ userId: string }> }) {
  const { userId } = await context.params;
  if (!isSameOriginPost(request.headers)) return new NextResponse(null, { status: 403 });
  const token = await requireToken();
  const form = await request.formData();
  const field = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" && value.trim() ? value.trim() : null;
  };
  const userPath = `/users/${encodeURIComponent(userId)}`;
  const backTo = (message: string) =>
    NextResponse.redirect(
      new URL(`${userPath}/reveal?error=${encodeURIComponent(message)}`, env.INROAD_ADMIN_APP_URL),
      303,
    );
  const problem = await permissionProblem(token, "users.reveal_pii");
  if (problem) return backTo(problem);
  if (!field("reason") || !field("case_reference")) {
    return backTo("Give a reason and a case reference.");
  }
  const result = await panelSend(
    token,
    "POST",
    `/admin/panel/users/${encodeURIComponent(userId)}/reveal`,
    {
      reason: field("reason"),
      case_reference: field("case_reference"),
      note: field("note"),
    },
  );
  if (result.status >= 400) {
    return backTo(apiMessage(result.body, "The details could not be shown."));
  }
  const identity = (result.body ?? {}) as Partial<Schemas["RevealResponse"]>;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Revealed details</title>
<link rel="icon" href="/icon.svg">
<style>body{font-family:system-ui,sans-serif;max-width:36rem;margin:3rem auto;padding:0 1rem}dt{font-size:.8rem;opacity:.7}dd{margin:0 0 1rem;word-break:break-all}</style>
</head>
<body>
<h1>Revealed details</h1>
<dl>
<dt>Email</dt><dd>${escapeHtml(identity.email ?? "Not set")}</dd>
<dt>Name</dt><dd>${escapeHtml(identity.name ?? "Not set")}</dd>
</dl>
<p>This view was recorded. It is not saved; close it when you are done.</p>
<p><a href="${escapeHtml(userPath)}">Back to the user</a></p>
</body>
</html>`;
  return new NextResponse(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
