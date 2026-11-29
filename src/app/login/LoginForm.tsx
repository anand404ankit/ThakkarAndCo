"use client";

import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { requestPasswordReset, signIn, type FormState } from "@/app/auth/actions";
import { buttonClass, Field, FormMessage, inputClass } from "@/components/form";

const LINK_ERROR = "That link is invalid or has expired. Ask an admin to resend it.";

export function LoginForm() {
  const [mode, setMode] = useState<"signin" | "reset">("signin");
  const linkError = useSearchParams().get("error") === "link" ? LINK_ERROR : undefined;

  return mode === "signin" ? (
    <SignInForm linkError={linkError} onForgot={() => setMode("reset")} />
  ) : (
    <ResetForm onBack={() => setMode("signin")} />
  );
}

function SignInForm({ linkError, onForgot }: { linkError?: string; onForgot: () => void }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {});

  return (
    <form action={action} className="space-y-4">
      <Field label="Email">
        <input name="email" type="email" autoComplete="email" required className={inputClass} />
      </Field>
      <Field label="Password">
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </Field>
      <FormMessage error={state.error ?? linkError} />
      <button type="submit" disabled={pending} className={`${buttonClass} w-full`}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <button type="button" onClick={onForgot} className="text-sm text-muted hover:text-brand">
        Forgot password?
      </button>
    </form>
  );
}

function ResetForm({ onBack }: { onBack: () => void }) {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPasswordReset, {});

  return (
    <form action={action} className="space-y-4">
      <p className="text-sm text-muted">We&apos;ll email you a link to set a new password.</p>
      <Field label="Email">
        <input name="email" type="email" autoComplete="email" required className={inputClass} />
      </Field>
      <FormMessage error={state.error} message={state.message} />
      <button type="submit" disabled={pending} className={`${buttonClass} w-full`}>
        {pending ? "Sending…" : "Send reset link"}
      </button>
      <button type="button" onClick={onBack} className="text-sm text-muted hover:text-brand">
        Back to sign in
      </button>
    </form>
  );
}
