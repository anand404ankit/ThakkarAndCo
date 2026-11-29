"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { buttonClass, FormMessage, inputClass } from "@/components/form";
import {
  CLIENT_STATUS_LABELS,
  CLIENT_STATUSES,
  CLIENT_TYPE_LABELS,
  CLIENT_TYPES,
  SERVICE_LABELS,
  SERVICES,
  STATES,
} from "@/lib/clients/constants";
import {
  FIELD_LABELS,
  missingRequired,
  readClientForm,
  type ClientFormValues,
  type FieldErrors,
} from "@/lib/clients/validation";
import { saveClient, type ClientFormState } from "./actions";

export type StaffOption = { id: string; name: string };

type Props = {
  initial: ClientFormValues;
  staff: StaffOption[];
  /** Present when editing an existing client. */
  clientId?: string;
  aadhaarLast4?: string | null;
};

const secondaryButton =
  "inline-flex items-center justify-center rounded-md border border-line bg-white px-4 py-2 text-sm font-medium text-ink hover:border-brand disabled:opacity-60";

export function ClientForm({ initial, staff, clientId, aadhaarLast4 }: Props) {
  const [state, action, pending] = useActionState<ClientFormState, FormData>(saveClient, {});
  const values = state.values ?? initial;
  const errors: FieldErrors = state.errors ?? {};
  const [clientType, setClientType] = useState(values.clientType);
  const isIndividual = clientType === "individual";
  const isEdit = Boolean(clientId);
  const hasAadhaarOnFile = Boolean(aadhaarLast4);

  // Track which mandatory fields are still empty, to enable/disable the buttons.
  const formRef = useRef<HTMLFormElement>(null);
  const check = (v: ClientFormValues) => ({
    status: v.status,
    active: missingRequired(v, "active", hasAadhaarOnFile),
    draft: missingRequired(v, "draft", hasAadhaarOnFile),
  });
  const [missing, setMissing] = useState(() => check(values));
  const recheck = () => {
    if (formRef.current) setMissing(check(readClientForm(new FormData(formRef.current))));
  };

  // After a failed save the form is refilled from state.values; re-sync with it.
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    setMissing(check(values));
    setClientType(values.clientType);
  }

  /** In the edit form, the chosen status decides which fields are mandatory. */
  const editLevel = missing.status === "active" ? "active" : "draft";
  const describe = (fields: (keyof ClientFormValues)[]) =>
    fields.map((f) => FIELD_LABELS[f]).join(", ");

  return (
    <form ref={formRef} action={action} onChange={recheck} className="space-y-6" noValidate>
      <p className="text-sm text-muted">
        Fields marked <Req /> are required to onboard a client.
      </p>
      {clientId && <input type="hidden" name="id" value={clientId} />}

      <Section title="Basic details">
        <Input label="Client type" required error={errors.clientType}>
          <select
            name="clientType"
            defaultValue={values.clientType}
            onChange={(e) => setClientType(e.currentTarget.value)}
            className={inputClass}
          >
            <option value="" disabled>
              Choose…
            </option>
            {CLIENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {CLIENT_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </Input>
        <Input label="Legal name (as per PAN)" required error={errors.name}>
          <input name="name" defaultValue={values.name} className={inputClass} />
        </Input>
        <Input
          label={isIndividual || !clientType ? "Date of birth" : "Date of incorporation"}
          required
          error={errors.dateOfBirth}
        >
          <input
            name="dateOfBirth"
            type="date"
            defaultValue={values.dateOfBirth}
            className={inputClass}
          />
        </Input>
        <Input label="Email" required error={errors.email}>
          <input name="email" type="email" defaultValue={values.email} className={inputClass} />
        </Input>
        <Input label="Mobile" required hint="10 digits, without +91" error={errors.mobile}>
          <input
            name="mobile"
            type="tel"
            inputMode="numeric"
            defaultValue={values.mobile}
            className={inputClass}
          />
        </Input>
      </Section>

      <Section title="Address">
        <Input label="Address" required error={errors.addressLine} wide>
          <textarea
            name="addressLine"
            rows={2}
            defaultValue={values.addressLine}
            className={inputClass}
          />
        </Input>
        <Input label="City" required error={errors.city}>
          <input name="city" defaultValue={values.city} className={inputClass} />
        </Input>
        <Input label="State" required error={errors.stateCode}>
          <select name="stateCode" defaultValue={values.stateCode} className={inputClass}>
            <option value="">Choose…</option>
            {STATES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </select>
        </Input>
        <Input label="PIN code" required error={errors.pincode}>
          <input
            name="pincode"
            inputMode="numeric"
            maxLength={6}
            defaultValue={values.pincode}
            className={inputClass}
          />
        </Input>
      </Section>

      <Section title="Tax identifiers">
        <Input label="PAN" required hint="e.g. ABCDE1234F" error={errors.pan}>
          <input
            name="pan"
            maxLength={10}
            defaultValue={values.pan}
            className={`${inputClass} uppercase`}
          />
        </Input>
        {isIndividual && (
          <Input
            label="Aadhaar"
            required={!hasAadhaarOnFile}
            hint={
              aadhaarLast4
                ? `On file: XXXX XXXX ${aadhaarLast4}. Enter the full number only to change it.`
                : "Only the last 4 digits are stored."
            }
            error={errors.aadhaar}
          >
            <input
              name="aadhaar"
              inputMode="numeric"
              autoComplete="off"
              maxLength={14}
              defaultValue={values.aadhaar}
              className={inputClass}
            />
          </Input>
        )}
        <Input label="GSTIN" hint="If GST-registered" error={errors.gstin}>
          <input
            name="gstin"
            maxLength={15}
            defaultValue={values.gstin}
            className={`${inputClass} uppercase`}
          />
        </Input>
        <Input label="TAN" hint="If applicable" error={errors.tan}>
          <input
            name="tan"
            maxLength={10}
            defaultValue={values.tan}
            className={`${inputClass} uppercase`}
          />
        </Input>
      </Section>

      <Section title="Services & assignment">
        <fieldset className="text-sm">
          <legend className="font-medium text-ink">
            Services
            <Req />
          </legend>
          <div className="mt-2 flex gap-6">
            {SERVICES.map((s) => (
              <label key={s} className="flex items-center gap-2 text-ink">
                <input
                  type="checkbox"
                  name="services"
                  value={s}
                  defaultChecked={values.services.includes(s)}
                  className="h-4 w-4 accent-brand"
                />
                {SERVICE_LABELS[s]}
              </label>
            ))}
          </div>
          {errors.services && <p className="mt-1 text-xs text-red-700">{errors.services}</p>}
        </fieldset>
        <Input label="Assigned to" error={errors.assignedTo}>
          <select name="assignedTo" defaultValue={values.assignedTo} className={inputClass}>
            <option value="">Unassigned</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Input>
        {isEdit && (
          <Input
            label="Status"
            hint="Active clients must have all onboarding details."
            error={errors.status}
          >
            <select name="status" defaultValue={values.status} className={inputClass}>
              {CLIENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {CLIENT_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </Input>
        )}
        <Input label="Notes" error={errors.notes} wide>
          <textarea name="notes" rows={3} defaultValue={values.notes} className={inputClass} />
        </Input>
      </Section>

      <div className="flex flex-wrap items-center gap-3">
        {isEdit ? (
          <button
            type="submit"
            disabled={pending || missing[editLevel].length > 0}
            className={`${buttonClass} disabled:cursor-not-allowed`}
          >
            {pending ? "Saving…" : "Save changes"}
          </button>
        ) : (
          <>
            <button
              type="submit"
              name="intent"
              value="active"
              disabled={pending || missing.active.length > 0}
              className={`${buttonClass} disabled:cursor-not-allowed`}
            >
              {pending ? "Saving…" : "Onboard client"}
            </button>
            <button
              type="submit"
              name="intent"
              value="draft"
              disabled={pending || missing.draft.length > 0}
              className={`${secondaryButton} disabled:cursor-not-allowed`}
            >
              Save as draft
            </button>
          </>
        )}
        <Link
          href={clientId ? `/clients/${clientId}` : "/clients"}
          className="text-sm text-muted hover:text-brand"
        >
          Cancel
        </Link>
        <FormMessage error={state.formError} />
      </div>
      {/* New client: show what a draft needs first, then what onboarding needs. */}
      <MissingHint
        fields={isEdit ? missing[editLevel] : missing.draft.length ? missing.draft : missing.active}
        describe={describe}
        prefix={
          isEdit
            ? editLevel === "active"
              ? "To save as Active, fill in"
              : "To save, fill in"
            : missing.draft.length
              ? "To save a draft, fill in"
              : "To onboard, fill in"
        }
      />
      {!isEdit && (
        <p className="text-xs text-muted">
          A draft only needs the Basic details section; you can complete the rest later.
        </p>
      )}
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <h2 className="font-display font-medium text-ink">{title}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Input({
  label,
  hint,
  error,
  wide,
  required,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  wide?: boolean;
  /** Marks the field with * (required to onboard). */
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={`block text-sm font-medium text-ink ${wide ? "sm:col-span-2" : ""}`}>
      {label}
      {required && <Req />}
      {children}
      {error ? (
        <span className="mt-1 block text-xs font-normal text-red-700">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>
      )}
    </label>
  );
}

function Req() {
  return (
    <>
      <span className="ml-0.5 text-red-700" aria-hidden="true">
        *
      </span>
      <span className="sr-only"> (required)</span>
    </>
  );
}

function MissingHint({
  fields,
  describe,
  prefix,
}: {
  fields: (keyof ClientFormValues)[];
  describe: (f: (keyof ClientFormValues)[]) => string;
  prefix: string;
}) {
  if (fields.length === 0) return null;
  return (
    <p className="text-xs text-muted" aria-live="polite">
      {prefix}: <span className="text-ink">{describe(fields)}</span>
    </p>
  );
}
