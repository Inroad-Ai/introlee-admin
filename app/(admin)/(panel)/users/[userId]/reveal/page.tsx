import { ActionForm } from "@/app/(admin)/(panel)/_components/ActionForm";
import { Flash } from "@/app/(admin)/(panel)/_components/Flash";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { currentAdmin, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { AccessDenied } from "@/components/composed/ReadState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { can } from "@/lib/permissions";

export default async function RevealPage({
  params,
  searchParams,
}: {
  params: Promise<{ userId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ userId }, search] = await Promise.all([params, searchParams]);
  const token = await requireToken();
  const path = `/users/${encodeURIComponent(userId)}`;
  try {
    const admin = await currentAdmin(token);
    if (!can(admin.permissions, "users.reveal_pii")) return <AccessDenied />;
    return (
      <>
        <PageHeader
          title="Reveal email and name"
          description="Shows the full email and name once. Your reason and case reference are recorded in the audit trail."
          back={{ href: path, label: "User" }}
        />
        <div className="space-y-6">
          <Flash search={search} />
          <Panel title="Why do you need it?">
            <ActionForm action={`${path}/reveal/result`} path="-" back="-" label="Reveal" />
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, path);
  }
}
