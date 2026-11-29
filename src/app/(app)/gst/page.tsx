import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "GST" };

export default function Page() {
  return (
    <>
      <PageHeader title="GST" description="GST registrations and returns." />
      <ComingSoon
        items={[
          "GSTR-1 / GSTR-3B filing tracker",
          "Due date reminders",
          "Return status per client",
        ]}
      />
    </>
  );
}
