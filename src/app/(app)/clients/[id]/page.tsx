import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buttonClass } from "@/components/form";
import { StatusBadge } from "@/components/StatusBadge";
import { canEdit, requireUser } from "@/lib/auth";
import { CLIENT_TYPE_LABELS, SERVICE_LABELS, stateName } from "@/lib/clients/constants";
import { getClient } from "@/lib/clients/data";

export const metadata: Metadata = { title: "Client" };

export default function ClientPage({ params }: PageProps<"/clients/[id]">) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading client…</p>}>
      <ClientDetail params={params} />
    </Suspense>
  );
}

function formatDate(iso: string | null) {
  if (!iso) return null;
  return new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

async function ClientDetail({ params }: { params: PageProps<"/clients/[id]">["params"] }) {
  const { id } = await params;
  const user = await requireUser();
  const client = await getClient(id);
  if (!client) notFound();

  const isIndividual = client.client_type === "individual";
  const address = [client.address_line, client.city, stateName(client.state_code), client.pincode]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-6">
      <Link href="/clients" className="text-sm text-muted hover:text-brand">
        ← All clients
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
              {client.name}
            </h1>
            <StatusBadge status={client.status} />
          </div>
          <p className="mt-1 text-sm text-muted">
            {CLIENT_TYPE_LABELS[client.client_type]}
            {client.pan && (
              <>
                {" "}
                · PAN <span className="font-mono">{client.pan}</span>
              </>
            )}
          </p>
        </div>
        {canEdit(user) && (
          <Link href={`/clients/${client.id}/edit`} className={buttonClass}>
            {client.status === "draft" ? "Complete onboarding" : "Edit"}
          </Link>
        )}
      </header>

      {client.status === "draft" && (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          This client is a draft. Complete the remaining details and set the status to Active to
          finish onboarding.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Contact">
          <Item label={isIndividual ? "Date of birth" : "Date of incorporation"}>
            {formatDate(client.date_of_birth)}
          </Item>
          <Item label="Email">
            {client.email && (
              <a href={`mailto:${client.email}`} className="hover:text-brand">
                {client.email}
              </a>
            )}
          </Item>
          <Item label="Mobile">
            {client.mobile && (
              <a href={`tel:+91${client.mobile}`} className="hover:text-brand">
                +91 {client.mobile}
              </a>
            )}
          </Item>
          <Item label="Address">{address || null}</Item>
        </Card>

        <Card title="Tax identifiers">
          <Item label="PAN" mono>
            {client.pan}
          </Item>
          {isIndividual && (
            <Item label="Aadhaar" mono>
              {client.aadhaar_last4 && `XXXX XXXX ${client.aadhaar_last4}`}
            </Item>
          )}
          <Item label="GSTIN" mono>
            {client.gstin}
          </Item>
          <Item label="TAN" mono>
            {client.tan}
          </Item>
        </Card>

        <Card title="Engagement">
          <Item label="Services">
            {client.services.length > 0 && client.services.map((s) => SERVICE_LABELS[s]).join(", ")}
          </Item>
          <Item label="Assigned to">{client.assigned?.full_name}</Item>
          <Item label="Onboarded">{formatDate(client.created_at)}</Item>
          <Item label="Last updated">{formatDate(client.updated_at)}</Item>
        </Card>

        <Card title="Notes">
          <p className="whitespace-pre-wrap text-sm text-ink">
            {client.notes || <span className="text-muted">No notes.</span>}
          </p>
        </Card>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <h2 className="font-display font-medium text-ink">{title}</h2>
      <dl className="mt-3 space-y-3">{children}</dl>
    </section>
  );
}

function Item({
  label,
  mono,
  children,
}: {
  label: string;
  mono?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-3 gap-2 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className={`col-span-2 text-ink ${mono ? "font-mono" : ""}`}>
        {children || <span className="text-muted">—</span>}
      </dd>
    </div>
  );
}
