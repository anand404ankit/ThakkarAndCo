import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { requireAdmin } from "@/lib/auth";
import type { Role } from "@/lib/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { InviteForm } from "./InviteForm";
import { MemberRow, type Member } from "./MemberRow";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return (
    <>
      <PageHeader title="Team" description="Invite staff and manage what they can access." />
      <Suspense fallback={<p className="text-sm text-muted">Loading team…</p>}>
        <TeamContent />
      </Suspense>
    </>
  );
}

async function TeamContent() {
  const me = await requireAdmin();

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return (
      <div className="rounded-lg border border-line bg-white p-6 text-sm shadow-sm">
        <p className="font-medium text-ink">Team management isn&apos;t set up yet</p>
        <p className="mt-2 text-muted">
          Add <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> (Supabase → Project
          Settings → API Keys → secret key) to <code className="font-mono">.env.local</code> and to
          Vercel&apos;s environment variables, then restart or redeploy.
        </p>
      </div>
    );
  }

  const members = await getMembers(me.id);

  return (
    <div className="space-y-6">
      <InviteForm />
      <div className="overflow-x-auto rounded-lg border border-line bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Member</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {members.map((m) => (
              <MemberRow key={`${m.id}-${m.role}-${m.active}`} member={m} />
            ))}
          </tbody>
        </table>
      </div>
      <RoleGuide />
    </div>
  );
}

async function getMembers(myId: string): Promise<Member[]> {
  const admin = createAdminClient();
  const [{ data: profiles, error }, { data: authData }] = await Promise.all([
    admin.from("profiles").select("id, full_name, role, active").order("created_at"),
    admin.auth.admin.listUsers({ perPage: 1000 }),
  ]);
  if (error) throw error;

  const authById = new Map(authData.users.map((u) => [u.id, u]));
  return (profiles ?? []).map((p) => {
    const authUser = authById.get(p.id);
    return {
      id: p.id,
      fullName: p.full_name,
      email: authUser?.email ?? "",
      role: p.role as Role,
      active: p.active,
      invitePending: Boolean(authUser?.invited_at && !authUser.last_sign_in_at),
      isMe: p.id === myId,
    };
  });
}

function RoleGuide() {
  return (
    <dl className="grid gap-4 text-sm sm:grid-cols-3">
      <div>
        <dt className="font-medium text-ink">Admin</dt>
        <dd className="text-muted">Everything, including managing the team.</dd>
      </div>
      <div>
        <dt className="font-medium text-ink">Staff</dt>
        <dd className="text-muted">Onboard clients, work on tickets, prepare ITR and GST filings.</dd>
      </div>
      <div>
        <dt className="font-medium text-ink">Viewer</dt>
        <dd className="text-muted">Read-only access.</dd>
      </div>
    </dl>
  );
}
