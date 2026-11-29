"use client";

import { useActionState } from "react";
import { setPassword, type FormState } from "@/app/auth/actions";
import { buttonClass, Field, FormMessage, inputClass } from "@/components/form";

export function SetPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(setPassword, {});

  return (
    <form action={action} className="space-y-4">
      <p className="text-sm text-muted">Choose a password to finish setting up your account.</p>
      <Field label="New password">
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className={inputClass}
        />
      </Field>
      <Field label="Confirm password">
        <input
          name="confirm"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className={inputClass}
        />
      </Field>
      <FormMessage error={state.error} />
      <button type="submit" disabled={pending} className={`${buttonClass} w-full`}>
        {pending ? "Saving…" : "Save password"}
      </button>
    </form>
  );
}
