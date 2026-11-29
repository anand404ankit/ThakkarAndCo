import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { buttonClass, inputClass } from "@/components/form";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { canEdit, requireUser } from "@/lib/auth";
import {
  CLIENT_STATUS_LABELS,
  CLIENT_STATUSES,
  CLIENT_TYPE_LABELS,
  SERVICE_LABELS,
  type Client,
} from "@/lib/clients/constants";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Clients" };

export default function ClientsPage({ searchParams }: PageProps<"/clients">) {
  return (
    <>
      <PageHeader title="Clients" description="Onboard and manage clients." />
      <Suspense fallback={<p className="text-sm text-muted">Loading clients…</p>}>
        <ClientsList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

type Row = Pick<
  Client,
  "id" | "name" | "client_type" | "pan" | "gstin" | "services" | "status"
> & { assigned: { full_name: string | null } | null };

async function ClientsList({ searchParams }: { searchParams: PageProps<"/clients">["searchParams"] }) {
  const user = await requireUser();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const status = typeof params.status === "string" ? params.status : "";

  const supabase = await createClient();
  let query = supabase
    .from("clients")
    .select(
      "id, name, client_type, pan, gstin, services, status, assigned:profiles!clients_assigned_to_fkey(full_name)",
    )
    .order("name")
    .limit(200);

  // Strip characters that have meaning in PostgREST filters before searching.
  const term = q.replace(/[^\p{L}\p{N} .@-]/gu, "").trim();
  if (term) query = query.or(`name.ilike.%${term}%,pan.ilike.%${term}%,gstin.ilike.%${term}%`);
  if ((CLIENT_STATUSES as readonly string[]).includes(status)) query = query.eq("status", status);

  const { data, error } = await query;
  if (error) throw error;
  const clients = (data ?? []) as unknown as Row[];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Form action="/clients" className="flex flex-wrap items-end gap-2">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search name, PAN or GSTIN"
            aria-label="Search clients"
            className={`${inputClass} mt-0 w-64`}
          />
          <select
            name="status"
            defaultValue={status}
            aria-label="Status"
            className={`${inputClass} mt-0 w-36`}
          >
            <option value="">All statuses</option>
            {CLIENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {CLIENT_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-md border border-line bg-white px-3 py-2 text-sm font-medium text-ink hover:border-brand"
          >
            Search
          </button>
        </Form>
        {canEdit(user) && (
          <Link href="/clients/new" className={buttonClass}>
            + New client
          </Link>
        )}
      </div>

      {clients.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line bg-white p-8 text-center text-sm text-muted">
          {q || status ? "No clients match your search." : "No clients yet."}
          {!q && !status && canEdit(user) && (
            <>
              {" "}
              <Link href="/clients/new" className="font-medium text-brand hover:underline">
                Onboard the first client
              </Link>
              .
            </>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-line bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">PAN</th>
                <th className="px-4 py-3 font-medium">GSTIN</th>
                <th className="px-4 py-3 font-medium">Services</th>
                <th className="px-4 py-3 font-medium">Assigned to</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {clients.map((c) => (
                <tr key={c.id} className="hover:bg-cream/60">
                  <td className="px-4 py-3">
                    <Link href={`/clients/${c.id}`} className="font-medium text-ink hover:text-brand">
                      {c.name}
                    </Link>
                    <p className="text-xs text-muted">{CLIENT_TYPE_LABELS[c.client_type]}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{c.pan ?? "—"}</td>
                  <td className="px-4 py-3 font-mono text-xs">{c.gstin ?? "—"}</td>
                  <td className="px-4 py-3">
                    {c.services.length ? c.services.map((s) => SERVICE_LABELS[s]).join(", ") : "—"}
                  </td>
                  <td className="px-4 py-3">{c.assigned?.full_name ?? "—"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
