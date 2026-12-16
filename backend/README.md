# Collectly Waitlist Backend

Express backend for Vercel. Stores waitlist submissions in Supabase.

## Supabase setup

1. Create a Supabase project.
2. In the SQL editor, run:

```sql
create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text,
  role text,
  monthly_invoices text,
  time_to_pay text,
  would_pay text,
  created_at timestamptz default now()
);
```

3. Copy your project URL and service role key into Vercel env vars:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`

## Deploy

Import this repo into Vercel and set the project root to `backend/`.

## Auth

Admin auth is disabled for preview. Re-enable by adding the `basicAuth` middleware to `/admin`, `/api/admin/waitlist`, and `/api/admin/export`.

## Health check

`GET /api/health` returns `{ ok, connected, storage }`. Use it to verify Supabase credentials.