import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware

from app.config import settings
from app.db import Base, engine
from app.models import *  # noqa: F401,F403
from app.routers import auth, clients, invoices, followups, promises, dashboard, import_csv

Base.metadata.create_all(bind=engine)

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
logger = logging.getLogger("collectly")

app = FastAPI(title=settings.APP_NAME, version="0.1.0")

origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        response.headers.setdefault("Permissions-Policy", "geolocation=(), microphone=(), camera=()")
        if request.url.scheme == "https":
            response.headers.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
        return response


app.add_middleware(SecurityHeadersMiddleware)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/ready")
def ready():
    # Basic readiness: DB reachable
    from app.db import SessionLocal
    try:
        db = SessionLocal()
        db.execute(__import__("sqlalchemy").text("SELECT 1"))
        db.close()
        return {"status": "ready"}
    except Exception as e:
        logger.error("readiness check failed: %s", e)
        from fastapi import HTTPException
        raise HTTPException(status_code=503, detail="not ready")


app.include_router(auth.router)
app.include_router(clients.router)
app.include_router(invoices.router)
app.include_router(followups.router)
app.include_router(promises.router)
app.include_router(dashboard.router)
app.include_router(import_csv.router)
