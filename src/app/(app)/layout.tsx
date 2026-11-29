import { Suspense } from "react";
import { AccountPanel } from "@/components/AccountPanel";
import { Sidebar } from "@/components/Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar
        account={
          <Suspense fallback={<div className="h-16" />}>
            <AccountPanel />
          </Suspense>
        }
      />
      <main className="flex-1 px-4 py-6 md:px-10 md:py-8">{children}</main>
    </div>
  );
}
