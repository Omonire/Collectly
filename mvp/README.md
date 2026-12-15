# Collectly MVP

AI-powered invoice follow-up and promise-to-pay tracker for B2B service firms.

## Stack

- Backend: FastAPI + SQLAlchemy + SQLite (swap DATABASE_URL for Postgres in production)
- Frontend: React + Vite + Tailwind CSS

## Run the backend

```bash
cd mvp/backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env
.venv/bin/uvicorn app.main:app --reload --port 8000
```

API docs: http://127.0.0.1:8000/docs

## Run the frontend

```bash
cd mvp/frontend
npm install
npm run dev
```

Frontend: http://127.0.0.1:5173 (proxies /api to the backend)

## Production deployment

### Backend

1. Copy `backend/.env.production.example` to `backend/.env` and fill in real values.
2. Use a managed Postgres database (set `DATABASE_URL`).
3. Run with Docker: `docker compose up -d` (from `mvp/`).
4. Or run directly: `uvicorn app.main:app --host 0.0.0.0 --port 8000`.
5. Health: `GET /health`, readiness: `GET /ready`.

### Frontend

1. Set `VITE_API_URL` to your backend URL.
2. Build: `npm run build`.
3. Deploy `dist/` to Vercel, Netlify, or nginx (see `Dockerfile`).

## MVP features

- Auth (register / login with JWT)
- Clients CRUD
- Invoices CRUD + mark paid + CSV import
- AI-drafted follow-up emails (template fallback, OpenAI if OPENAI_API_KEY set)
- Approve / edit / send follow-ups (mock send, logged)
- Promise-to-pay tracking
- Dashboard summary
