import { redirect } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";

import { getEvalReport } from "@/app/(admin)/agent-observability/_lib/api";
import { EVALS, UUID } from "@/app/(admin)/agent-observability/_lib/evals";
import { permissionProblem } from "@/lib/api/admin";
import { getAdminSessionToken } from "@/lib/auth/session";

/** Downloads the PDF report of the named runs, or of every judge model's newest
 * run. Anything that goes wrong is said on the Evals page. */
export async function GET(request: NextRequest) {
  const token = await getAdminSessionToken();
  if (!token) redirect("/login");
  if (await permissionProblem(token, "runs.read")) redirect(`${EVALS}?report=failed`);
  const runs = [...new Set(request.nextUrl.searchParams.getAll("run"))];
  const report = runs.every((id) => UUID.test(id))
    ? await getEvalReport(token, runs).catch(() => null)
    : null;
  if (report?.status === 401) redirect("/login");
  if (!report?.ok || !report.headers.get("content-type")?.startsWith("application/pdf")) {
    redirect(`${EVALS}?report=failed`);
  }
  const day = new Date().toISOString().slice(0, 10);
  return new NextResponse(report.body, {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="introlee-evaluation-report-${day}.pdf"`,
      "cache-control": "no-store",
    },
  });
}
