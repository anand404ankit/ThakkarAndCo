import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Clients" };

export default function Page() {
  return (
    <>
      <PageHeader title="Clients" description="Onboard and manage clients." />
      <ComingSoon
        items={[
          "Client onboarding form (PAN, Aadhaar, GSTIN, contact details)",
          "Client list with search",
          "Document storage via Supabase",
        ]}
      />
    </>
  );
}
