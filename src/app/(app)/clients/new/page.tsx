import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { canEdit, requireUser } from "@/lib/auth";
import { emptyClientValues, getAssignableStaff } from "@/lib/clients/data";
import { ClientForm } from "../ClientForm";

export const metadata: Metadata = { title: "New client" };

export default function NewClientPage() {
  return (
    <>
      <PageHeader
        title="Onboard a client"
        description="Add the client's details, tax identifiers and the services you'll provide."
      />
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <NewClientForm />
      </Suspense>
    </>
  );
}

async function NewClientForm() {
  const user = await requireUser();
  if (!canEdit(user)) redirect("/clients");
  const staff = await getAssignableStaff();

  return (
    <ClientForm
      initial={{ ...emptyClientValues, assignedTo: user.role === "staff" ? user.id : "" }}
      staff={staff}
    />
  );
}
