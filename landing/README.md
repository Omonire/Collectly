# Collectly Waitlist Landing Page

Static marketing and waitlist website for Collectly. Built with HTML, CSS, and vanilla JavaScript; no frontend framework or build step is required.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page markup and content |
| `styles.css` | Core layout, colors, typography, responsive styles |
| `premium.css` | Additional visual refinements and section styling |
| `app.js` | Page interactions, animations, demo behavior, waitlist API request |
| `assets/` | Brand assets |
| `vercel.json` | Vercel routing and response headers |
| `WAITLIST-SETUP.md` | Waitlist configuration and field mapping |

## Waitlist API

The page posts submissions to:

```text
https://collectly-waitlist-backend.vercel.app/api/waitlist
```

The API stores submissions in the shared Neon database table `public.waitlist`. Required fields are name and email. The backend validates email format.

## Run locally

From this directory:

```bash
python3 -m http.server 3000
```

Open `http://localhost:3000`. Avoid opening the HTML file directly with `file://`, because browser security restrictions can affect network requests.

## Deploy

Vercel project: `collectly-waitlist`.

- Repository: `Omonire/Collectly`
- Branch: `master`
- Root directory: `landing/`
- Framework: Other / static
- Build command: none
- Output directory: `.`

## Development notes

- The interactive dashboard in the landing page is a demo with sample data; it is not the authenticated main application dashboard.
- The waitlist backend URL is a public service URL and is configured in `app.js`.
- Respect the Content Security Policy in `vercel.json` when adding external resources.
- Honor `prefers-reduced-motion` when changing animations.
- Keep the landing page independent of the main app frontend in `Omonire/Collectly-Main`.

## Related docs

- [Repository overview](../README.md)
- [Waitlist backend](../backend/README.md)
- [Waitlist setup](WAITLIST-SETUP.md)
