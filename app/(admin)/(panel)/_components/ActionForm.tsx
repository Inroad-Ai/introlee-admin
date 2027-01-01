import type { ReactNode } from "react";

import { sendPanelAction } from "@/app/(admin)/(panel)/_lib/actions";
import { REASONS } from "@/app/(admin)/(panel)/_lib/reasons";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

/**
 * A sensitive action: a reason, a case reference and an optional note are
 * required on every one and land in the audit trail. `fields` are hidden
 * body fields (`f_<name>`); `children` add visible ones.
 */
export function ActionForm({
  path,
  back,
  label,
  method = "POST",
  danger = false,
  description,
  fields = {},
  children,
  sensitive = true,
  action,
  noteRequired = false,
}: {
  path: string;
  back: string;
  label: string;
  method?: "POST" | "PATCH";
  danger?: boolean;
  description?: ReactNode;
  fields?: Record<string, string>;
  children?: ReactNode;
  sensitive?: boolean;
  action?: string;
  noteRequired?: boolean;
}) {
  return (
    <form
      action={action ?? sendPanelAction}
      method={action ? "post" : undefined}
      className="grid gap-3 rounded-nest bg-surface-raised p-4"
    >
      {description ? <p className="text-sm text-ink-muted">{description}</p> : null}
      <input type="hidden" name="path" value={path} />
      <input type="hidden" name="back" value={back} />
      <input type="hidden" name="method" value={method} />
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={`f_${name}`} value={value} />
      ))}
      {children}
      {sensitive ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Reason">
            <Select dense name="reason" required defaultValue="">
              <option value="" disabled>
                Choose
              </option>
              {REASONS.map((reason) => (
                <option key={reason.value} value={reason.value}>
                  {reason.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Case reference" hint="Ticket or incident id">
            <Input dense name="case_reference" required minLength={3} maxLength={80} />
          </Field>
          <Field label={noteRequired ? "Note (required)" : "Note"}>
            <Input dense name="note" maxLength={500} required={noteRequired} />
          </Field>
        </div>
      ) : null}
      <div>
        <Button type="submit" size="sm" variant={danger ? "danger" : "quiet"}>
          {label}
        </Button>
      </div>
    </form>
  );
}
