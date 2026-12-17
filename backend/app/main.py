"""FastAPI application entrypoint for NEXUS AI."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db.analytics_db import init_analytics_db
from app.db.metadata_db import init_metadata_db
from app.routers import datasets, health, industries


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Ensure both isolated SQLite databases exist on startup."""
    init_metadata_db()
    init_analytics_db()
    yield


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="Multi-Industry Intelligent Data Analytics Using AI Agents (Phase 1)",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(datasets.router)
app.include_router(industries.router)
