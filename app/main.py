from __future__ import annotations

import time
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.auth.router import router as auth_router
from app.config import settings
from app.db.session import engine
from app.elections.router import router as elections_router
from app.observability.logging import configure_logging, get_logger
from app.votes.router import router as votes_router

STARTED_AT = time.monotonic()
_cold = True
log = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    configure_logging(debug=settings.debug)
    # Vercel: attach DB pool idle-cleanup when running on Vercel Fluid compute.
    # from vercel.functions import attach_database_pool
    # attach_database_pool(engine.sync_engine)
    log.info("startup")
    yield
    await engine.dispose()
    log.info("shutdown")


app = FastAPI(title=settings.app_name, lifespan=lifespan)

# Cheap/critical routers registered eagerly; heavy deps (networkx/pgvector/web3) stay lazy inside handlers.
app.include_router(auth_router)
app.include_router(elections_router)
app.include_router(votes_router)


@app.get("/api/health")
async def health() -> dict[str, object]:
    global _cold
    cold = _cold
    _cold = False
    return {
        "status": "ok",
        "cold": cold,
        "uptime_s": round(time.monotonic() - STARTED_AT, 3),
    }
