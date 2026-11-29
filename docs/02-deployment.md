# Deployment

The app is hosted on **Vercel**, with **Supabase** providing the database, authentication and file storage.

> **Status:** Not yet deployed. The steps below describe the intended setup.

## Environments

| Environment | Git branch | Vercel | Supabase |
| --- | --- | --- | --- |
| Production | `main` | Production deployment | Production project |
| Preview | any pull request | Preview deployment per PR | Production project for now; a separate staging project is recommended once real client data is stored |
| Local | — | — | See [Local Setup](01-local-setup.md) |

## First-time Vercel setup

1. Sign in to [vercel.com](https://vercel.com) and choose **Add New → Project**.
2. Import the GitHub repository. Vercel detects Next.js automatically; keep the default build settings:
   - Build command: `npm run build`
   - Output directory: `.next`
   - Install command: `npm install`
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (mark as **Sensitive**)

   Apply them to Production, Preview and Development as needed.
4. Click **Deploy**.

## Supabase configuration for a deployed site

Once the Vercel URL is known (and again for any custom domain):

1. Supabase dashboard → **Authentication → URL Configuration**.
2. Set **Site URL** to the production URL, e.g. `https://thakkar-co.vercel.app`.
3. Add redirect URLs for sign-in callbacks:
   - `https://<production-domain>/**`
   - `https://*-<vercel-team>.vercel.app/**` (preview deployments)
   - `http://localhost:3000/**` (local development)

## Day-to-day releases

- Merging to `main` deploys to production automatically.
- Every pull request gets its own preview URL, posted on the PR by Vercel.
- To roll back, open the Vercel dashboard → **Deployments**, choose a previous deployment and select **Promote to Production**.

## Database changes

Database schema changes are kept as SQL migrations in `supabase/migrations/` and applied with the Supabase CLI:

```bash
npx supabase link --project-ref <project-ref>
npx supabase db push
```

Apply migrations **before** merging code that depends on them.

## Pre-deploy checklist

- [ ] `npm run lint` and `npm run build` pass locally
- [ ] New environment variables have been added in Vercel
- [ ] Database migrations have been applied
- [ ] Supabase redirect URLs include any new domain
