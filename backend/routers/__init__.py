from routers.auth import router as auth_router
from routers.health import router as health_router
from routers.agents import router as agents_router

__all__ = ["auth_router", "health_router", "agents_router"]
