import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { navItems } from "@/lib/nav";

export default function DashboardPage() {
  const modules = navItems.filter((i) => i.href !== "/dashboard");

  return (
    <>
      <PageHeader title="Dashboard" description="Welcome to Thakkar & Co. operations." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {modules.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className="rounded-lg border border-line bg-white p-5 shadow-sm transition hover:border-brand"
          >
            <h2 className="font-display font-medium text-ink">{m.label}</h2>
            <p className="mt-1 text-sm text-muted">{m.description}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
