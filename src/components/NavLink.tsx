"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

type Props = { href: string; children: React.ReactNode };

const base = "whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors";
const activeClass = `${base} bg-brand text-white`;
const idleClass = `${base} text-ink hover:bg-cream`;

/**
 * Sidebar link that highlights when it matches the current URL.
 * The URL is only known at request time on dynamic routes (e.g. /clients/[id]),
 * so the highlight streams in behind <Suspense>; the fallback is the plain link.
 */
export function NavLink({ href, children }: Props) {
  return (
    <Suspense
      fallback={
        <Link href={href} className={idleClass}>
          {children}
        </Link>
      }
    >
      <ActiveAwareLink href={href}>{children}</ActiveAwareLink>
    </Suspense>
  );
}

function ActiveAwareLink({ href, children }: Props) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={active ? activeClass : idleClass}>
      {children}
    </Link>
  );
}
