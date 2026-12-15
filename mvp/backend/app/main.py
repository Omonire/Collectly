from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db import Base, engine
from app.models import *  # noqa: F401,F403
from app.routers import auth, clients, invoices, followups, promises, dashboard, import_csv

Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.APP_NAME)

origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


app.include_router(auth.router)
app.include_router(clients.router)
app.include_router(invoices.router)
app.include_router(followups.router)
app.include_router(promises.router)
app.include_router(dashboard.router)
app.include_router(import_csv.router)
