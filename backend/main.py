"""
Aegis Health AI — FastAPI Backend
Multi-agent preventive healthcare intelligence platform.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from database import engine, Base
import models  # noqa: F401 — registers all models with SQLAlchemy
from routers import auth_router, health_router, agents_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all tables on startup
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Aegis Health AI",
    description="Multi-agent preventive healthcare intelligence platform. "
                "Detect chronic disease risk before symptoms appear.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api")
app.include_router(health_router, prefix="/api")
app.include_router(agents_router, prefix="/api")


@app.get("/")
def root():
    return {
        "name": "Aegis Health AI",
        "version": "1.0.0",
        "status": "operational",
        "docs": "/docs",
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/api/config/provider")
def get_provider_info():
    """Returns the active LLM provider — used by the frontend to show which AI is powering analysis."""
    from config import get_settings
    s = get_settings()
    provider_labels = {
        "anthropic":   {"name": "Claude Sonnet 4.6",        "vendor": "Anthropic"},
        "gemini":      {"name": "Gemini 2.5 Flash",         "vendor": "Google"},
        "gemini-lite": {"name": "Gemini 2.5 Flash Lite",    "vendor": "Google"},
        "openai":      {"name": "GPT-4o Mini",               "vendor": "OpenAI"},
    }
    info = provider_labels.get(s.llm_provider, {"name": "Unknown", "vendor": "Unknown"})
    return {
        "provider": s.llm_provider,
        "model_name": info["name"],
        "vendor": info["vendor"],
    }
