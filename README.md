<div align="center">

# Collectly — Waitlist & Early Access

**Stop chasing. Start collecting.**

The public landing page and waitlist collection service for Collectly.

[Waitlist website](https://collectly-waitlist.vercel.app) · [Main app](https://collectly-eight.vercel.app) · [Main application repository](https://github.com/Omonire/Collectly-Main)

</div>

---

## Purpose

This repository contains the public-facing waitlist experience and its supporting API. It is separate from the Collectly main application repository.

## Repository structure

| Path | Responsibility |
| --- | --- |
| `landing/` | Static marketing and waitlist website |
| `landing/index.html` | Page content and structure |
| `landing/styles.css`, `landing/premium.css` | Visual system and responsive styling |
| `landing/app.js` | Interactions and waitlist form submission |
| `backend/` | Express API for waitlist submissions |
| `backend/api/index.js` | Waitlist, health, and current preview admin endpoints |

## Waitlist data flow

1. A visitor submits the waitlist form on the landing page.
2. The page sends the form data to `https://collectly-waitlist-backend.vercel.app/api/waitlist`.
3. The API validates the required name and email fields.
4. The API stores the submission in `public.waitlist` in Neon PostgreSQL.
5. The API responds with a success status or a readable error.

The landing page and API are deployed separately from the main app. The shared Neon database allows the waitlist and main app to use separate tables without mixing their records.

## Technology

- Landing page: HTML, CSS, vanilla JavaScript
- API: Node.js, Express
- Database: Neon PostgreSQL
- Hosting: Vercel

## Local development

### Landing page

```bash
cd landing
python3 -m http.server 3000
```

Open `http://localhost:3000`.

### Backend

```bash
cd backend
npm install
npm run dev
```

Configure `DATABASE_URL` in an ignored local `.env` file and in the waitlist backend's Vercel project.

## Database

Use the shared schema maintained in [Collectly-Main/backend/schema.sql](https://github.com/Omonire/Collectly-Main/blob/main/backend/schema.sql).

The waitlist API writes to `public.waitlist`. Do not point it at the users or onboarding tables.

## Deployment

| Component | Vercel project | Root directory |
| --- | --- | --- |
| Waitlist website | `collectly-waitlist` | `landing/` |
| Waitlist API | `collectly-waitlist-backend` | `backend/` |

Both projects deploy from this repository's `master` branch. The backend requires `DATABASE_URL` configured in Vercel.

## Related documentation

- [Landing page guide](landing/README.md)
- [Backend guide](backend/README.md)
- [Waitlist setup notes](landing/WAITLIST-SETUP.md)

## Project status

The waitlist website and API are separate deployed components. The admin interface in this repository is a waitlist preview utility; the future main-app admin experience is not part of this project.

## License

Private repository. All rights reserved.
