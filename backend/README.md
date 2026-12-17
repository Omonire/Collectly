# Collectly Waitlist Backend

Express backend for Vercel. Stores waitlist submissions in Neon Postgres.

## Neon setup

1. Create a Neon project at neon.tech.
2. Copy the connection string (it looks like `postgres://user:pass@host/db?sslmode=require`).
3. In the Neon SQL editor, run the waitlist table definition below. For the combined schema used by both the waitlist and main MVP app, use [`Omonire/Collectly-Main/backend/schema.sql`](https://github.com/Omonire/Collectly-Main/blob/main/backend/schema.sql). Run that complete file once to create both `public.waitlist` and `public.users`.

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

4. Set `DATABASE_URL` in this backend Vercel project to the same Neon connection string used by the main app backend. The frontend and backend URLs are hardcoded in source; `FRONTEND_URL` is not required.

## Deploy

Import this repo into Vercel and set the project root to `backend/`.

## Auth

Admin auth is disabled for preview. Re-enable by adding the `basicAuth` middleware to `/admin`, `/api/admin/waitlist`, and `/api/admin/export`.

## Health check

`GET /api/health` returns `{ ok, connected, storage }`. Use it to verify the Neon connection.