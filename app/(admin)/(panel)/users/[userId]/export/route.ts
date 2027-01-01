import { NextResponse, type NextRequest } from "next/server";

import { apiMessage, panelSend, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { permissionProblem } from "@/lib/api/admin";
import { env } from "@/lib/env";
import { isSameOriginPost } from "@/lib/request-origin";

/** Creates a one-time export and redeems it in the same request, so the
 * download token never reaches the browser. Both steps are audited. */
export async function POST(request: NextRequest, context: { params: Promise<{ userId: string }> }) {
  const { userId } = await context.params;
  if (!isSameOriginPost(request.headers)) return new NextResponse(null, { status: 403 });
  const token = await requireToken();
  const form = await request.formData();
  const field = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" && value.trim() ? value.trim() : null;
  };
  const backTo = (message: string) =>
    NextResponse.redirect(
      new URL(
        `/users/${encodeURIComponent(userId)}?tab=actions&error=${encodeURIComponent(message)}`,
        env.INROAD_ADMIN_APP_URL,
      ),
      303,
    );
  const problem = await permissionProblem(token, "users.export");
  if (problem) return backTo(problem);
  if (!field("reason") || !field("case_reference")) {
    return backTo("Give a reason and a case reference.");
  }
  const created = await panelSend(
    token,
    "POST",
    `/admin/panel/users/${encodeURIComponent(userId)}/export`,
    {
      reason: field("reason"),
      case_reference: field("case_reference"),
      note: field("note"),
    },
  );
  const downloadToken = (created.body as { download_token?: string } | null)?.download_token;
  if (created.status >= 400 || !downloadToken) {
    return backTo(apiMessage(created.body, "The export could not be made."));
  }
  const redeemed = await panelSend(token, "POST", "/admin/panel/exports/redeem", {
    download_token: downloadToken,
  });
  if (redeemed.status >= 400) {
    return backTo(apiMessage(redeemed.body, "The export could not be downloaded."));
  }
  return new NextResponse(JSON.stringify(redeemed.body, null, 2), {
    headers: {
      "content-type": "application/json",
      "content-disposition": `attachment; filename="introlee-user-${userId.slice(0, 8).replace(/[^\w-]/g, "")}.json"`,
      "cache-control": "no-store",
    },
  });
}
