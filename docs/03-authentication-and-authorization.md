# Authentication & Authorization

Who can sign in to the app, and what each person is allowed to do.

> **Status:** Sign-in, password reset, invites and the admin **Team** page are built. Role checks inside the ITR/GST/Client/Ticket modules will be added as those modules are built.

## Overview

- **Authentication** uses Supabase Auth: **Continue with Google**, or email and password.
- **Accounts are invite-only.** The first admin is created in the Supabase dashboard; after that, admins invite everyone else from the **Team** page (`/team`).
- **Roles** (`admin`, `staff`, `viewer`) live in the `profiles` table and can only be changed by server code that has checked the caller is an admin.

## Roles

| Role | Intended for | Can |
| --- | --- | --- |
| `admin` | Partners | Everything, including inviting staff and changing roles |
| `staff` | Accountants / associates | Onboard clients, work on tickets, prepare ITR and GST filings |
| `viewer` | Read-only access (e.g. auditors, interns) | View clients, tickets and filings; no changes |

Clients themselves do not have accounts in the first version.

## One-time Supabase setup

Do these once per Supabase project (production, and staging if you add one).

### 1. Run the migration

Open the Supabase dashboard → **SQL Editor** and run each file in [`supabase/migrations/`](../supabase/migrations/) **in filename order**:

1. [`20261111000000_create_profiles.sql`](../supabase/migrations/20261111000000_create_profiles.sql)
2. [`20261130000000_grant_profiles_access.sql`](../supabase/migrations/20261130000000_grant_profiles_access.sql). Newer Supabase projects don't automatically let the app read tables created in SQL; without these grants, signing in sends you straight back to the login page.

Alternatively, with the Supabase CLI:

```bash
npx supabase link --project-ref <project-ref>
npx supabase db push
```

This creates:

- **`profiles`** table: `id`, `full_name`, `role`, `active`, `created_at`
- A trigger that creates a profile, with role `viewer`, for every new auth user
- **`current_user_role()`**, a SQL helper for future Row Level Security policies

### 2. Turn off public sign-up

**Authentication → Sign In / Providers → Email** → turn off **Allow new users to sign up**. Invites are then the only way to get an account.

### 3. Point email links at the app

The app verifies email links at `/auth/confirm`. In **Authentication → Emails → Templates**, replace the link in these two templates:

| Template | Link to use |
| --- | --- |
| **Invite user** | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/auth/set-password` |
| **Reset password** | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/auth/set-password` |

Example invite template body:

```html
<h2>You've been invited to Thakkar &amp; Co.</h2>
<p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/auth/set-password">Accept the invite and set your password</a></p>
```

Also set **Authentication → URL Configuration → Site URL** to the app's address (`http://localhost:3000` for local development, the production URL once deployed — see [Deployment](02-deployment.md)).

### 4. Set up email sending (before inviting real staff)

Supabase's built-in email has tight rate limits and is only meant for testing. Configure a real provider under **Authentication → Emails → SMTP Settings** (e.g. Resend, Postmark, Amazon SES or Google Workspace SMTP).

### 5. Add the service role key

The Team page uses the Supabase **secret / service_role** key to send invites and change roles. Add it to `.env.local` locally and to Vercel's environment variables:

```
SUPABASE_SERVICE_ROLE_KEY=...
```

Find it under **Project Settings → API Keys**. It bypasses all database security, so never prefix it with `NEXT_PUBLIC_` and never commit it.

### 6. Enable Google sign-in

**In Google Cloud Console** ([console.cloud.google.com](https://console.cloud.google.com)):

1. Create a project (or pick an existing one).
2. **APIs & Services → OAuth consent screen**: choose **External**, fill in the app name (Thakkar & Co.), support email and logo, and add the scopes `openid`, `.../auth/userinfo.email` and `.../auth/userinfo.profile`. Publish the app ("In production") so anyone you invite can use it; these basic scopes don't need Google verification.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - **Authorized JavaScript origins**: your site URLs, e.g. `https://thakkar-co.vercel.app` and `http://localhost:3000`
   - **Authorized redirect URIs**: `https://<project-ref>.supabase.co/auth/v1/callback` (copy the exact value from the Supabase Google provider page)
4. Copy the **Client ID** and **Client secret**.

**In Supabase**: **Authentication → Sign In / Providers → Google** → enable, paste the Client ID and Client secret, and save.

Also make sure **Authentication → URL Configuration → Redirect URLs** includes `https://<your-domain>/**` and `http://localhost:3000/**`, because Google sign-in returns to `/auth/callback` on the app.

**How it stays invite-only:** with public sign-up turned off (step 2), Google sign-in only works for emails that already have an account. Supabase links the Google login to the existing account when the emails match, so the person keeps their role. Anyone else is sent back to the login page with an error.

## Creating the first admin

The app can't invite anyone until an admin exists, so the first one is created by hand.

1. Supabase dashboard → **Authentication → Users → Add user → Create new user**. Enter the partner's email and a temporary password, and tick **Auto Confirm User**.
2. In the **SQL Editor**, promote them:

   ```sql
   update public.profiles
   set role = 'admin', full_name = 'Partner Name'
   where id = (select id from auth.users where email = 'partner@example.com');
   ```

3. They can now sign in at `/login`, either with **Continue with Google** (if the email is a Google account) or with the password, which they can change with **Forgot password?**.

Additional admins can be invited from the Team page with the role **Admin**.

## Adding staff and viewers (Team page)

Admins see a **Team** link at the bottom of the sidebar.

1. Fill in **Full name**, **Email** and **Role**, then click **Send invite**.
2. The new member receives an email, clicks the link, sets a password on `/auth/set-password`, and is signed in. If their invited email is a Google account, they can instead just use **Continue with Google** on the login page.
3. Until they accept, the member's status shows **Invite pending**, with a **Resend invite** button.

From the same page, admins can:

| Action | What happens |
| --- | --- |
| Change role | Pick a new role from the dropdown; it saves immediately |
| Deactivate | Blocks sign-in (the account is banned in Supabase Auth and marked inactive). Their name stays on past work |
| Reactivate | Restores access with the same role |

Safety rules, enforced on the server:

- The **last active admin** can't be demoted or deactivated, so the firm can't lock itself out.
- Admins can't deactivate themselves.

## How it works in the code

| Piece | File | Purpose |
| --- | --- | --- |
| Proxy | `src/proxy.ts`, `src/lib/supabase/proxy.ts` | Refreshes the session cookie on every request; sends signed-out visitors to `/login` |
| Current user | `src/lib/auth.ts` | `getCurrentUser()`, `requireUser()`, `requireAdmin()` — verify the user with Supabase and load their role |
| Auth actions | `src/app/auth/actions.ts` | Sign in, sign out, request password reset, set password |
| Email link handler | `src/app/auth/confirm/route.ts` | Verifies invite and reset links, then signs the user in |
| Google sign-in | `signInWithGoogle` in `src/app/auth/actions.ts`, `src/app/auth/callback/route.ts` | Sends the user to Google, then exchanges the returned code for a session |
| Team page | `src/app/(app)/team/` | Admin-only page and Server Actions for invites, roles and deactivation |
| Admin client | `src/lib/supabase/admin.ts` | Service-role Supabase client; server-only |
| Roles | `src/lib/roles.ts` | Role list and labels |

In Next.js 16 the request interceptor is `proxy.ts` (it was `middleware.ts` in earlier versions).

### Protecting new pages and actions

- **Pages:** call `requireUser()` or `requireAdmin()` in a component inside a `<Suspense>` boundary. The app has Cache Components enabled, so reading the session outside `<Suspense>` is a build error. See `src/app/(app)/team/page.tsx` for the pattern.
- **Server Actions:** call `requireUser()` / `requireAdmin()` at the top of **every** action. Actions can be called directly, so hiding a button is not protection.
- **Database tables:** enable Row Level Security on every new table and write policies using `public.current_user_role()`, for example:

  ```sql
  create policy "staff can edit clients" on public.clients
    for update to authenticated
    using (public.current_user_role() in ('admin', 'staff'));
  ```

## Security notes

- The publishable (anon) key is designed to be public, but it only stays safe if RLS is enabled on every table.
- The `profiles` table has **no** insert/update/delete policies, so nobody can change their own role from the browser. Role changes go through admin-checked Server Actions using the service role key.
- New accounts always start as `viewer`; the role is never read from sign-up metadata, because users can set that themselves.
- Client documents (PAN, Aadhaar, bank statements) are sensitive personal data. Storage buckets holding them must be private and protected by policies.
