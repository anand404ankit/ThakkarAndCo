import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "ITR" };

export default function Page() {
  return (
    <>
      <PageHeader title="ITR" description="Income Tax Return filings." />
      <ComingSoon
        items={[
          "ITR filing tracker by assessment year",
          "Income Tax portal connectivity",
          "Filing status and acknowledgements",
        ]}
      />
    </>
  );
}
