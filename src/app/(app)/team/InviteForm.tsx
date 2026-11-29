"use client";

import { useActionState, useEffect, useRef } from "react";
import { buttonClass, Field, FormMessage, inputClass } from "@/components/form";
import { ROLE_LABELS, ROLES } from "@/lib/roles";
import { inviteMember, type ActionState } from "./actions";

export function InviteForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(inviteMember, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.message) formRef.current?.reset();
  }, [state]);

  return (
    <form
      ref={formRef}
      action={action}
      className="space-y-4 rounded-lg border border-line bg-white p-5 shadow-sm"
    >
      <h2 className="font-display font-medium text-ink">Invite a team member</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Full name">
          <input name="fullName" required className={inputClass} />
        </Field>
        <Field label="Email">
          <input name="email" type="email" required className={inputClass} />
        </Field>
        <Field label="Role">
          <select name="role" defaultValue="staff" className={inputClass}>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={buttonClass}>
          {pending ? "Sending…" : "Send invite"}
        </button>
        <FormMessage error={state.error} message={state.message} />
      </div>
    </form>
  );
}
