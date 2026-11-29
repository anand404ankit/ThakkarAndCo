"use client";

import { useActionState, useState } from "react";
import { FormMessage } from "@/components/form";
import { ROLE_LABELS, ROLES, type Role } from "@/lib/roles";
import { updateMember, type ActionState } from "./actions";

export type Member = {
  id: string;
  fullName: string | null;
  email: string;
  role: Role;
  active: boolean;
  invitePending: boolean;
  isMe: boolean;
};

const smallButton =
  "rounded-md border border-line px-2.5 py-1 text-xs font-medium text-ink hover:border-brand disabled:opacity-60";

export function MemberRow({ member }: { member: Member }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(updateMember, {});
  const [role, setRole] = useState<Role>(member.role);

  // If the server refused a change, put the dropdown back to the saved role.
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    if (state.error) setRole(member.role);
  }

  return (
    <tr className={member.active ? "" : "text-muted"}>
      <td className="px-4 py-3">
        <p className="font-medium text-ink">
          {member.fullName || "—"} {member.isMe && <span className="text-xs text-muted">(you)</span>}
        </p>
        <p className="text-xs text-muted">{member.email}</p>
      </td>
      <td className="px-4 py-3">
        <form action={action} className="flex items-center gap-2">
          <input type="hidden" name="id" value={member.id} />
          <input type="hidden" name="intent" value="role" />
          <select
            name="role"
            value={role}
            disabled={pending || !member.active}
            onChange={(e) => {
              setRole(e.currentTarget.value as Role);
              e.currentTarget.form?.requestSubmit();
            }}
            aria-label={`Role for ${member.email}`}
            className="rounded-md border border-line bg-white px-2 py-1 text-sm"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
        </form>
      </td>
      <td className="px-4 py-3 text-sm">
        {!member.active ? "Deactivated" : member.invitePending ? "Invite pending" : "Active"}
      </td>
      <td className="px-4 py-3">
        <form action={action} className="flex flex-wrap items-center justify-end gap-2">
          <input type="hidden" name="id" value={member.id} />
          {member.active && member.invitePending && (
            <button name="intent" value="resend" disabled={pending} className={smallButton}>
              Resend invite
            </button>
          )}
          {member.active && !member.isMe && (
            <button name="intent" value="deactivate" disabled={pending} className={smallButton}>
              Deactivate
            </button>
          )}
          {!member.active && (
            <button name="intent" value="reactivate" disabled={pending} className={smallButton}>
              Reactivate
            </button>
          )}
        </form>
        <div className="mt-1 text-right">
          <FormMessage error={state.error} message={state.message} />
        </div>
      </td>
    </tr>
  );
}
