import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { canEdit, requireUser } from "@/lib/auth";
import { clientToFormValues, getAssignableStaff, getClient } from "@/lib/clients/data";
import { ClientForm } from "../../ClientForm";

export const metadata: Metadata = { title: "Edit client" };

export default function EditClientPage({ params }: PageProps<"/clients/[id]/edit">) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <EditClient params={params} />
    </Suspense>
  );
}

async function EditClient({ params }: { params: PageProps<"/clients/[id]/edit">["params"] }) {
  const { id } = await params;
  const user = await requireUser();
  if (!canEdit(user)) redirect(`/clients/${id}`);

  const [client, staff] = await Promise.all([getClient(id), getAssignableStaff()]);
  if (!client) notFound();

  return (
    <>
      <PageHeader title={`Edit ${client.name}`} />
      <ClientForm
        initial={clientToFormValues(client)}
        staff={staff}
        clientId={client.id}
        aadhaarLast4={client.aadhaar_last4}
      />
    </>
  );
}
