import Link from "next/link";
import { Logo } from "@/components/Logo";
import { NavLink } from "@/components/NavLink";
import { navItems } from "@/lib/nav";

/** `account` is rendered at the bottom; it reads the session, so pass it inside <Suspense>. */
export function Sidebar({ account }: { account: React.ReactNode }) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-line bg-white md:sticky md:top-0 md:h-screen md:w-60 md:border-b-0 md:border-r">
      <div className="px-5 py-5">
        <Link href="/dashboard" aria-label="Thakkar & Co. dashboard">
          <Logo size={40} withTagline />
        </Link>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
        {navItems.map((item) => (
          <NavLink key={item.href} href={item.href}>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto">{account}</div>
    </aside>
  );
}
