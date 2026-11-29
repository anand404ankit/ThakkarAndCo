import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Role } from "@/lib/roles";

export type CurrentUser = {
  id: string;
  email: string;
  fullName: string | null;
  role: Role;
};

type AuthState =
  | { status: "signed-out" }
  /** Signed in with Supabase, but no active profile (missing row, deactivated, or unreadable). */
  | { status: "no-access" }
  | { status: "ok"; user: CurrentUser };

/**
 * Verifies the session with Supabase Auth (getUser) and loads the user's profile.
 * Deduplicated per request.
 */
const getAuthState = cache(async (): Promise<AuthState> => {
  // Supabase checks session expiry against the clock (Date.now()), which Next.js
  // won't allow during prerendering/prefetching. Wait for the real request first.
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "signed-out" };

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, role, active")
    .eq("id", user.id)
    .maybeSingle();
  if (error) console.error("Could not load profile for", user.id, error.message);
  if (!profile || !profile.active) return { status: "no-access" };

  return {
    status: "ok",
    user: {
      id: user.id,
      email: user.email ?? "",
      fullName: profile.full_name,
      role: profile.role as Role,
    },
  };
});

/** The signed-in, active user with their role, or null. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const state = await getAuthState();
  return state.status === "ok" ? state.user : null;
}

/** Use in pages and Server Actions that need any signed-in user. */
export async function requireUser(): Promise<CurrentUser> {
  const state = await getAuthState();
  if (state.status === "signed-out") redirect("/login");
  if (state.status === "no-access") redirect("/login?error=access");
  return state.user;
}

/** Use in pages and Server Actions that are admin-only. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}

/** Admin and staff can create and edit records; viewers are read-only. */
export function canEdit(user: CurrentUser) {
  return user.role === "admin" || user.role === "staff";
}
