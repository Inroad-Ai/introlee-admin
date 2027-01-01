import Link from "next/link";

import { ActionForm } from "@/app/(admin)/(panel)/_components/ActionForm";
import type { Schemas } from "@/app/(admin)/(panel)/_lib/api";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Panel } from "@/components/ui/Panel";
import { can, type AdminPermission } from "@/lib/permissions";

/** Only the actions the admin's role can use are shown; the API checks again. */
export function ActionsTab({
  user,
  permissions,
  path,
}: {
  user: Schemas["UserSummary"];
  permissions: readonly AdminPermission[];
  path: string;
}) {
  const api = `/admin/panel/users/${user.id}`;
  const back = `${path}?tab=actions`;
  const none = !(
    [
      "users.force_logout",
      "users.disable",
      "users.enable",
      "users.mark_verified",
      "users.export",
      "users.reveal_pii",
      "outreach.pause",
    ] as const
  ).some((permission) => can(permissions, permission));
  return (
    <div className="space-y-6">
      <Panel title="Related">
        <ul className="space-y-1 text-sm">
          <li>
            <Link className="text-signal-teal hover:underline" href={`/runs?user_id=${user.id}`}>
              Runs for this user
            </Link>
          </li>
          {can(permissions, "users.reveal_pii") ? (
            <li>
              <Link className="text-signal-teal hover:underline" href={`${path}/reveal`}>
                Reveal email and name
              </Link>
            </li>
          ) : null}
        </ul>
      </Panel>
      {none ? <EmptyState>Your role cannot change this account.</EmptyState> : null}
      {can(permissions, "users.force_logout") ? (
        <Panel title="Force logout">
          <ActionForm
            path={`${api}/force-logout`}
            back={back}
            label="Sign out everywhere"
            description="Ends every session this person has."
          />
        </Panel>
      ) : null}
      {!user.disabled && can(permissions, "users.disable") ? (
        <Panel title="Disable account">
          <ActionForm
            path={`${api}/disable`}
            back={back}
            label="Disable account"
            danger
            description="The person cannot sign in until the account is enabled again."
          />
        </Panel>
      ) : null}
      {user.disabled && can(permissions, "users.enable") ? (
        <Panel title="Enable account">
          <ActionForm path={`${api}/enable`} back={back} label="Enable account" />
        </Panel>
      ) : null}
      {!user.verified && can(permissions, "users.mark_verified") ? (
        <Panel title="Mark email verified">
          <ActionForm
            path={`${api}/mark-verified`}
            back={back}
            label="Mark verified"
            noteRequired
            description="Say in the note how you checked that they own the address."
          />
        </Panel>
      ) : null}
      {can(permissions, "users.export") ? (
        <Panel title="Export data">
          <ActionForm
            action={`${path}/export`}
            path="-"
            back="-"
            label="Download export"
            description="Downloads this person's data as a JSON file. Handle it with care."
          />
        </Panel>
      ) : null}
      {can(permissions, "outreach.pause") ? (
        <Panel title="Pause sending">
          <ActionForm
            path="/admin/panel/outreach/pauses"
            back={back}
            label="Pause sending"
            danger
            fields={{ user_id: user.id }}
            description="Stops messages for this person only, for the hours you choose."
          >
            <Field label="Hours (1 to 72)" className="max-w-40">
              <Input
                dense
                type="number"
                name="f_hours"
                min={1}
                max={72}
                step={1}
                required
                defaultValue={24}
              />
            </Field>
          </ActionForm>
        </Panel>
      ) : null}
    </div>
  );
}
