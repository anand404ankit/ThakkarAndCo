"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { isRole } from "@/lib/roles";
import { createAdminClient } from "@/lib/supabase/admin";

export type ActionState = { error?: string; message?: string };

const BAN_FOREVER = "876000h"; // ~100 years

/** True if at least one active admin other than `excludeId` exists. */
async function hasAnotherActiveAdmin(excludeId: string) {
  const admin = createAdminClient();
  const { count } = await admin
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin")
    .eq("active", true)
    .neq("id", excludeId);
  return (count ?? 0) > 0;
}

export async function inviteMember(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const fullName = String(formData.get("fullName") ?? "").trim();
  const role = formData.get("role");
  if (!email || !fullName) return { error: "Enter a name and email." };
  if (!isRole(role)) return { error: "Choose a role." };

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
  });
  if (error || !data.user) {
    return { error: error?.message ?? "Could not send the invite." };
  }

  // The DB trigger created the profile as 'viewer'; set the chosen role here.
  const { error: roleError } = await admin
    .from("profiles")
    .update({ role, full_name: fullName })
    .eq("id", data.user.id);
  if (roleError) return { error: `Invite sent, but setting the role failed: ${roleError.message}` };

  revalidatePath("/team");
  return { message: `Invite sent to ${email}.` };
}

export async function updateMember(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const intent = formData.get("intent");
  if (!id) return { error: "Missing member." };

  const admin = createAdminClient();
  const { data: target } = await admin
    .from("profiles")
    .select("role, active")
    .eq("id", id)
    .single();
  if (!target) return { error: "Member not found." };

  if (intent === "role") {
    const role = formData.get("role");
    if (!isRole(role)) return { error: "Choose a role." };
    if (role === target.role) return {};
    if (target.role === "admin" && target.active && !(await hasAnotherActiveAdmin(id))) {
      return { error: "You can't demote the last admin." };
    }
    const { error } = await admin.from("profiles").update({ role }).eq("id", id);
    if (error) return { error: error.message };
  } else if (intent === "deactivate") {
    if (id === me.id) return { error: "You can't deactivate yourself." };
    if (target.role === "admin" && !(await hasAnotherActiveAdmin(id))) {
      return { error: "You can't deactivate the last admin." };
    }
    const { error } = await admin.auth.admin.updateUserById(id, { ban_duration: BAN_FOREVER });
    if (error) return { error: error.message };
    await admin.from("profiles").update({ active: false }).eq("id", id);
  } else if (intent === "reactivate") {
    const { error } = await admin.auth.admin.updateUserById(id, { ban_duration: "none" });
    if (error) return { error: error.message };
    await admin.from("profiles").update({ active: true }).eq("id", id);
  } else if (intent === "resend") {
    const { data: authUser } = await admin.auth.admin.getUserById(id);
    const email = authUser.user?.email;
    if (!email) return { error: "Member has no email." };
    const { error } = await admin.auth.admin.inviteUserByEmail(email);
    if (error) return { error: error.message };
    return { message: `Invite re-sent to ${email}.` };
  } else {
    return { error: "Unknown action." };
  }

  revalidatePath("/team");
  return {};
}
