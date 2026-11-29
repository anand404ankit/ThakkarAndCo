import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Return point after signing in with Google (OAuth, PKCE flow).
 * Supabase adds ?code=... on success, or ?error=... if sign-in was refused
 * (for example, the Google account's email has not been invited).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) redirect("/dashboard");
  }

  redirect("/login?error=google");
}
