"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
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
import type { ClientFormValues, FieldErrors } from "@/lib/clients/validation";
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

  return (
    <form action={action} className="space-y-6" noValidate>
      {clientId && <input type="hidden" name="id" value={clientId} />}

      <Section title="Basic details">
        <Input label="Client type" error={errors.clientType}>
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
        <Input label="Legal name (as per PAN)" error={errors.name}>
          <input name="name" defaultValue={values.name} className={inputClass} />
        </Input>
        <Input
          label={isIndividual || !clientType ? "Date of birth" : "Date of incorporation"}
          error={errors.dateOfBirth}
        >
          <input
            name="dateOfBirth"
            type="date"
            defaultValue={values.dateOfBirth}
            className={inputClass}
          />
        </Input>
        <Input label="Email" error={errors.email}>
          <input name="email" type="email" defaultValue={values.email} className={inputClass} />
        </Input>
        <Input label="Mobile" hint="10 digits, without +91" error={errors.mobile}>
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
        <Input label="Address" error={errors.addressLine} wide>
          <textarea
            name="addressLine"
            rows={2}
            defaultValue={values.addressLine}
            className={inputClass}
          />
        </Input>
        <Input label="City" error={errors.city}>
          <input name="city" defaultValue={values.city} className={inputClass} />
        </Input>
        <Input label="State" error={errors.stateCode}>
          <select name="stateCode" defaultValue={values.stateCode} className={inputClass}>
            <option value="">Choose…</option>
            {STATES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </select>
        </Input>
        <Input label="PIN code" error={errors.pincode}>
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
        <Input label="PAN" hint="e.g. ABCDE1234F" error={errors.pan}>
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
          <legend className="font-medium text-ink">Services</legend>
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
          <button type="submit" disabled={pending} className={buttonClass}>
            {pending ? "Saving…" : "Save changes"}
          </button>
        ) : (
          <>
            <button
              type="submit"
              name="intent"
              value="active"
              disabled={pending}
              className={buttonClass}
            >
              {pending ? "Saving…" : "Onboard client"}
            </button>
            <button
              type="submit"
              name="intent"
              value="draft"
              disabled={pending}
              className={secondaryButton}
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
      {!isEdit && (
        <p className="text-xs text-muted">
          A draft only needs client type, name and PAN; you can complete it later.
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
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={`block text-sm font-medium text-ink ${wide ? "sm:col-span-2" : ""}`}>
      {label}
      {children}
      {error ? (
        <span className="mt-1 block text-xs font-normal text-red-700">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>
      )}
    </label>
  );
}
