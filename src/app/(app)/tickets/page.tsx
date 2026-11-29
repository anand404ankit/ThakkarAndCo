import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Tickets" };

export default function Page() {
  return (
    <>
      <PageHeader title="Tickets" description="Track client requests and work items." />
      <ComingSoon
        items={[
          "Create and assign tickets",
          "Status tracking (open, in progress, resolved)",
          "Comments and attachments",
        ]}
      />
    </>
  );
}
