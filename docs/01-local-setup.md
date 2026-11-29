# Local Setup

How to run the Thakkar & Co. app on your machine.

## Prerequisites

- **Node.js 20 or later** (the project is developed on Node 24)
- **npm** (comes with Node)
- Access to the team's **Supabase project** (ask an admin to invite you)

## 1. Clone and install

```bash
git clone <repo-url> thakkar-co
cd thakkar-co
npm install
```

## 2. Configure environment variables

Copy the example file and fill in the values:

```bash
cp .env.example .env.local
```

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase dashboard → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase dashboard → Project Settings → API Keys → publishable (anon) key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase dashboard → Project Settings → API Keys → secret (service_role) key. Server-only; needed for the Team page |

`.env.local` is git-ignored, so put real values there. `.env.example` is committed and should only hold placeholders.

## 3. Set up Supabase (first time only)

Run the database migration and create the first admin, as described in [Authentication & Authorization](03-authentication-and-authorization.md#one-time-supabase-setup). Without this, signing in will not work.

## 4. Run the app

```bash
npm run dev
```

Open http://localhost:3000 for the public homepage. **Log in** takes you to `/login`; after signing in you land on `/dashboard`.

## Useful scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server with hot reload |
| `npm run build` | Creates a production build (run this before pushing to catch errors) |
| `npm run start` | Serves the production build locally |
| `npm run lint` | Runs ESLint |

## Project structure

```
src/
  app/
    page.tsx        Public homepage (services, contact us, log in button)
    (app)/          Signed-in pages that share the sidebar layout
      dashboard/    Dashboard
      clients/      Client onboarding & management
      tickets/      Ticket management
      itr/          ITR filings & portal connectivity
      gst/          GST returns
      team/         Admin-only: invite staff, change roles
    auth/           Email-link handler and set-password page
    login/          Sign-in page (no sidebar)
    icon.svg        Favicon
    globals.css     Brand colours and fonts
  components/       Shared UI (Logo, Sidebar, PageHeader, ...)
  lib/
    auth.ts         getCurrentUser / requireUser / requireAdmin
    roles.ts        Role list and labels
    nav.ts          Sidebar menu items
    contact.ts      Phone number and map link shown on the homepage
    supabase/       Supabase clients: client.ts (browser), server.ts (server),
                    admin.ts (service role, server-only), proxy.ts (session refresh)
  proxy.ts          Runs on every request: refreshes session, sends signed-out
                    visitors to /login (except /, /login and /auth/*)
supabase/
  migrations/       SQL migrations
public/brand/       Logo files
docs/               This documentation
```

## Notes

- The project uses **Next.js 16**, which differs from older versions in several places (for example, `middleware.ts` is now `proxy.ts`). Version-matched docs ship with the package at `node_modules/next/dist/docs/`.
- Brand colours (`brand`, `cream`, `ink`, `muted`, `line`) are defined in `src/app/globals.css` and can be used as Tailwind classes, e.g. `bg-brand`, `text-ink`.
