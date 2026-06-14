# Adugu

Set goals, show up daily, become your own anchor. A personal-growth web app:
**goals + steps**, **daily affirmations**, a **daily story (journal)**, and a
**progress dashboard** with streaks — all synced to the cloud behind a login.

Built with **Next.js 16 (App Router) + TypeScript + Tailwind v4 + Supabase**.

## Setup (one-time, ~5 minutes)

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project** (free tier is fine).
2. Wait for it to finish provisioning.

### 2. Add the database schema

1. In Supabase: **SQL Editor → New query**.
2. Paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and **Run**.
   - This creates the tables, locks them down with Row-Level Security (each user
     only sees their own data), and seeds a starter set of affirmations for every
     new account.

### 3. Wire up your keys

1. In Supabase: **Project Settings → API**.
2. Copy the **Project URL** and the **anon / public** key.
3. Open [`.env.local`](.env.local) and fill them in:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
   ```

> Tip: For the fastest start, in **Authentication → Providers → Email**, you can
> turn **"Confirm email" off** so sign-up logs you straight in. (Turn it back on
> before sharing the app with anyone.)

### 4. Run it

```bash
npm run dev
```

Open <http://localhost:3000>, create an account, and you're in.

## What's where

| Path | Purpose |
| --- | --- |
| `app/login/` | Auth (email + password) and `signIn`/`signUp`/`signOut` actions |
| `app/(app)/page.tsx` | **Today** hub — affirmation, daily story, next steps, streak |
| `app/(app)/goals/` | Goals + steps with progress bars |
| `app/(app)/journal/` | One story per day + history |
| `app/(app)/affirmations/` | Affirmation of the day + manage your list |
| `app/(app)/dashboard/` | Streak, goal counts, recent activity |
| `app/(app)/actions.ts` | All server-side mutations |
| `lib/supabase/` | Browser + server clients and the auth proxy helper |
| `lib/dates.ts` | Local-day keys + streak calculation |
| `proxy.ts` | Auth gate (Next 16's renamed `middleware`) |
| `supabase/schema.sql` | Tables, RLS policies, seed data |

## How progress works

Completing a step, finishing a goal, or saving a daily story writes a row to
`progress_log`. The dashboard and streak are computed from that log — any day
with at least one event keeps your streak alive (it survives until you miss a
full day).

## Ideas for next

- Email/push reminders to write today's story
- Mood-over-time chart
- Goal templates themed around attachment work
- Deploy to Vercel (add the two env vars in the project settings)
