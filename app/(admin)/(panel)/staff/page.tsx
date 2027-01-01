import { Fragment } from "react";

import { ActionForm } from "@/app/(admin)/(panel)/_components/ActionForm";
import { Flash } from "@/app/(admin)/(panel)/_components/Flash";
import { panelError } from "@/app/(admin)/(panel)/_components/read";
import { When } from "@/app/(admin)/(panel)/_components/Values";
import { currentAdmin, panelGet, requireToken } from "@/app/(admin)/(panel)/_lib/api";
import { count, words } from "@/app/(admin)/(panel)/_lib/format";
import { AccessDenied, EmptyReadState } from "@/components/composed/ReadState";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { Select } from "@/components/ui/Select";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CellStack, Table, Td, Th, Tr } from "@/components/ui/Table";
import { can } from "@/lib/permissions";

const PATH = "/staff";
const ROLES = ["viewer", "support", "operator", "owner"];

function RoleOptions() {
  return ROLES.map((role) => (
    <option key={role} value={role}>
      {words(role)}
    </option>
  ));
}

export default async function StaffPage({
  searchParams,
}: {
  searchParams: Promise<{ done?: string; error?: string }>;
}) {
  const search = await searchParams;
  const token = await requireToken();
  try {
    const admin = await currentAdmin(token);
    if (!can(admin.permissions, "admins.manage")) return <AccessDenied />;
    const staff = await panelGet(token, "/admin/panel/staff");
    return (
      <>
        <PageHeader title="Staff" description="Who can use this console, and what they can do." />
        <div className="space-y-6">
          <Flash search={search} />
          <Panel flush title="Staff">
            {staff.length === 0 ? (
              <EmptyReadState resource="staff" />
            ) : (
              <Table
                caption="Staff"
                head={
                  <>
                    <Th>Person</Th>
                    <Th>Role</Th>
                    <Th>Status</Th>
                    <Th align="right">Sessions</Th>
                    <Th>Last sign-in</Th>
                    <Th>Added</Th>
                  </>
                }
              >
                {staff.map((person) => (
                  <Fragment key={person.id}>
                    <Tr>
                      <Td>
                        <CellStack title={person.name} detail={person.email} />
                      </Td>
                      <Td>{words(person.role)}</Td>
                      <Td>
                        <StatusBadge status={person.status} />
                      </Td>
                      <Td numeric>{count(person.active_sessions)}</Td>
                      <Td>
                        <When at={person.last_login_at} />
                      </Td>
                      <Td>
                        <When at={person.created_at} dateOnly />
                      </Td>
                    </Tr>
                    <Tr>
                      <Td colSpan={6}>
                        <details>
                          <summary className="cursor-pointer text-sm font-sans-semibold text-ink-muted">
                            Manage {person.name}
                          </summary>
                          <div className="mt-3 space-y-3">
                            <ActionForm
                              path={`/admin/panel/staff/${person.id}`}
                              method="PATCH"
                              back={PATH}
                              label="Save change"
                            >
                              <div className="grid gap-3 sm:grid-cols-2">
                                <Field label="Role">
                                  <Select dense name="f_role" defaultValue="">
                                    <option value="">No change</option>
                                    <RoleOptions />
                                  </Select>
                                </Field>
                                <Field label="Status">
                                  <Select dense name="f_status" defaultValue="">
                                    <option value="">No change</option>
                                    <option value="active">Active</option>
                                    <option value="disabled">Disabled</option>
                                  </Select>
                                </Field>
                              </div>
                            </ActionForm>
                            <ActionForm
                              path={`/admin/panel/staff/${person.id}/revoke-sessions`}
                              back={PATH}
                              label="Sign out everywhere"
                              danger
                            />
                          </div>
                        </details>
                      </Td>
                    </Tr>
                  </Fragment>
                ))}
              </Table>
            )}
          </Panel>
          <Panel title="Invite staff">
            <ActionForm path="/admin/panel/staff" back={PATH} label="Invite">
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Email">
                  <Input dense type="email" name="f_email" required autoComplete="off" />
                </Field>
                <Field label="Name">
                  <Input dense name="f_name" required autoComplete="off" />
                </Field>
                <Field label="Role">
                  <Select dense name="f_role" required defaultValue="viewer">
                    <RoleOptions />
                  </Select>
                </Field>
              </div>
            </ActionForm>
          </Panel>
        </div>
      </>
    );
  } catch (error) {
    return panelError(error, PATH);
  }
}
