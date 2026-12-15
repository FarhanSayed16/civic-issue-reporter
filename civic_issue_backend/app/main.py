from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from app.core.encryption import get_key_b64, AAD_VALUE
from app.api import auth, issues, users, notifications, admin, analytics, ai, messages
from app.core.db import create_tables
from app.core.config import settings
from app.core.rate_limiter import limiter, RateLimitExceeded, rate_limit_handler

app = FastAPI(title="SwachhCity API", version="1.0.0")

# Add rate limiter to app
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, rate_limit_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
)


@app.on_event("startup")
async def startup_event():
    try:
        create_tables()
        print(f"[ok] Database ready (schema={settings.DB_SCHEMA}, postgres={settings.is_postgres})")
    except Exception as e:
        print(f"[error] Error creating database tables: {e}")


# Mount static files for frontend / local uploads fallback
try:
    app.mount("/static", StaticFiles(directory="static"), name="static")
except Exception:
    pass

# Routers
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/users", tags=["Users"])
app.include_router(issues.router, prefix="/issues", tags=["Issues"])
app.include_router(notifications.router, prefix="/notifications", tags=["Notifications"])
app.include_router(admin.router, prefix="/admin", tags=["Admin Dashboard"])
app.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
app.include_router(ai.router, prefix="/ai", tags=["AI"])
app.include_router(messages.router, prefix="/messages", tags=["Messages"])


@app.get("/")
def root():
    return {
        "message": "SwachhCity Backend Running",
        "env": settings.APP_ENV,
        "demo_mode": settings.DEMO_MODE,
    }


@app.get("/health")
def health():
    """Liveness for hosts. DB ping is reported but does not fail the process."""
    db_status = "unknown"
    try:
        from sqlalchemy import text
        from app.core.db import SessionLocal

        db = SessionLocal()
        try:
            db.execute(text("SELECT 1"))
            db_status = "ok"
        finally:
            db.close()
    except Exception as e:
        db_status = f"degraded: {type(e).__name__}"

    overall = "ok" if db_status == "ok" else "degraded"
    return {
        "status": overall,
        "app": "swachhcity",
        "env": settings.APP_ENV,
        "db": db_status,
        "db_schema": settings.DB_SCHEMA if settings.is_postgres else "sqlite",
        "storage": settings.STORAGE_PROVIDER,
        "demo_mode": settings.DEMO_MODE,
    }


@app.get("/frontend")
async def frontend():
    """Serve the static frontend HTML if present."""
    return FileResponse("static/index.html")


@app.get("/encryption/config")
async def encryption_config():
    return JSONResponse({
        "key_b64": get_key_b64(),
        "aad": AAD_VALUE.decode("ascii"),
    })
