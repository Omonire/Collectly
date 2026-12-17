# Collectly Waitlist API

Express API deployed as a Vercel serverless function. It accepts waitlist submissions and stores them in Neon PostgreSQL.

## Responsibilities

- Health check for the database connection
- Validate and save waitlist submissions
- Provide current preview endpoints for listing/exporting waitlist entries

This service is not the main Collectly account/authentication API.

## Environment

Configure the following variable in an ignored local `.env` file and in the `collectly-waitlist-backend` Vercel project:

```env
DATABASE_URL=postgres://USER:PASSWORD@HOST/DBNAME?sslmode=require
```

Use the same Neon connection string as the main application backend. Never commit the connection string.

## Database

Run the shared schema from [Collectly-Main/backend/schema.sql](https://github.com/Omonire/Collectly-Main/blob/main/backend/schema.sql).

This API writes only to `public.waitlist`. The main application uses `public.users` and `public.user_onboarding`; those tables are maintained by the main API.

## Endpoints

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check Neon connectivity |
| POST | `/api/waitlist` | Validate and save a waitlist submission |
| GET | `/api/admin/waitlist` | Current preview endpoint for listing submissions |
| GET | `/api/admin/export` | Current preview endpoint for CSV export |
| GET | `/admin` | Current waitlist admin HTML preview |

### Waitlist request body

```json
{
  "name": "Mira Okafor",
  "email": "mira@example.com",
  "company": "Northwind Studio",
  "role": "Founder",
  "monthlyInvoices": "6–20",
  "timeToPay": "8–14 days",
  "wouldPay": "Maybe"
}
```

Name and email are required. Other fields are optional.

## Local development

```bash
npm install
npm run dev
```

## Deployment

Vercel project: `collectly-waitlist-backend`. Set the root directory to `backend/`, configure `DATABASE_URL`, and deploy from `master`.

## Operational notes

- The landing page calls the fixed backend URL in `landing/app.js`.
- CORS currently allows the deployed waitlist site and main site origins.
- The admin endpoints are preview functionality. Do not expose them as a production admin system without adding proper authentication and authorization.
- Keep waitlist records separate from authenticated account and onboarding data.
