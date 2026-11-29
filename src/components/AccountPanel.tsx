import { signOut } from "@/app/auth/actions";
import { NavLink } from "@/components/NavLink";
import { requireUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/roles";

export async function AccountPanel() {
  const user = await requireUser();

  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-line px-3 py-3 md:flex-col md:items-stretch">
      {user.role === "admin" && (
        <nav className="flex md:flex-col">
          <NavLink href="/team">Team</NavLink>
        </nav>
      )}
      <div className="flex flex-1 items-center justify-between gap-3 px-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">{user.fullName || user.email}</p>
          <p className="text-xs text-muted">{ROLE_LABELS[user.role]}</p>
        </div>
        <form action={signOut}>
          <button type="submit" className="text-xs font-medium text-muted hover:text-brand">
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
