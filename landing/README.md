# Collectly landing page

Static landing page for **Collectly** — "Stop chasing. Start collecting."
Plain HTML, CSS and JavaScript. No framework. No build step.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page markup and copy |
| `styles.css` | Base styles, brand colors, 3D hero effect, responsive layout |
| `premium.css` | Premium layer: refined type and cards, Security section styles, dark footer |
| `app.js` | Waitlist config + form logic, interactive dashboard demo, scroll effect, reveal animations |
| `vercel.json` | Vercel static deploy settings and security headers |
| `assets/` | Brand logos copied from `.design/` |
| `WAITLIST-SETUP.md` | How the waitlist sends answers to Google Forms |

## Preview locally

From this `landing/` folder:

```bash
python3 -m http.server 3000
```

Then open <http://localhost:3000>. Any static server works, for example `npx serve .`.

Do not open `index.html` directly with `file://` if the form does not behave as expected. Some browsers restrict requests from `file://` pages.

## Connect the waitlist

The form sends every answer directly to your Google Form, so the visitor submits once on the site. If the send fails, the page offers a pre-filled Google Form link as fallback. The form link and field IDs are at the top of `app.js`. See [`WAITLIST-SETUP.md`](WAITLIST-SETUP.md) to change them.

## Deploy on Vercel

### Option A: Vercel dashboard (recommended)

1. Push this repo to GitHub.
2. In Vercel, click **Add New → Project** and import `Omonire/Collectly`.
3. Set **Root Directory** to `landing`.
4. Framework Preset: **Other**. Build Command: leave empty. Output Directory: leave empty (or `.`).
5. Click **Deploy**.

Every push to `master` then deploys the `landing/` folder.

### Option B: Vercel CLI

```bash
npx vercel --cwd landing
```

For production: `npx vercel --cwd landing --prod`.

## Notes

- `vercel.json` adds security headers: Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy and Permissions-Policy. These headers apply on Vercel only, not on the local Python server.
- The Content-Security-Policy allows Google Fonts and `https://docs.google.com` (the waitlist sends signups there). If you add a new external script, font or API, add its domain to the policy.
- The Demo section is an interactive preview with sample data in `app.js`. It is not connected to a backend. Click a filter, pick an invoice, edit the draft, and approve it to see the dashboard update.
- The Security section copy comes from `PLAN.md` (human approval, encryption, minimal data retention, SOC 2 on the roadmap). Update it if any claim changes.
- The hero uses CSS 3D transforms driven by scroll (`--p` set by `app.js`). It turns off when the visitor has `prefers-reduced-motion` enabled.
- Fonts (Plus Jakarta Sans, Inter, JetBrains Mono) load from Google Fonts with system fallbacks.
- Edit copy in `index.html` and brand colors at the top of `styles.css` and `premium.css`.
