"""
TalentVerse API - Main application entry point.
A platform for India's creative talent to collaborate, share work, and grow.
"""
import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from config.database import close_db, connect_db
from config.settings import settings
from routes import auth, collaborations, companies, jobs, portfolio, users, feed, messages, groups

# Configure logging
logger = logging.getLogger(__name__)
logging.basicConfig(
    level=logging.INFO if not settings.DEBUG else logging.DEBUG,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR.parent / "frontnend"
if not FRONTEND_DIR.exists():
    FRONTEND_DIR = BASE_DIR.parent / "Frontend"
FRONTEND_DIST = FRONTEND_DIR / "dist"


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Manage application lifecycle:
    - Connect to database on startup
    - Close connection on shutdown
    """
    logger.info("🚀 Starting TalentVerse API...")
    await connect_db()
    yield
    logger.info("🛑 Shutting down TalentVerse API...")
    await close_db()


# Initialize FastAPI app with production settings
app = FastAPI(
    title="TalentVerse API",
    description="Backend for India's creative talent platform",
    version="1.0.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

# Configure CORS for security
origins = settings.ALLOWED_ORIGINS
if settings.FRONTEND_URL:
    origins.append(settings.FRONTEND_URL)

# Allow all vercel.app subdomains (handles preview deployments too)
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["*"],
)


# API Routes
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(jobs.router, prefix="/api/jobs", tags=["Jobs"])
app.include_router(portfolio.router, prefix="/api/portfolio", tags=["Portfolio"])
app.include_router(
    collaborations.router,
    prefix="/api/collaborations",
    tags=["Collaborations"],
)
app.include_router(companies.router, prefix="/api/companies", tags=["Companies"])
app.include_router(feed.router, prefix="/api/feed", tags=["Feed"])
app.include_router(messages.router, prefix="/api/messages", tags=["Messages"])
app.include_router(groups.router, prefix="/api/groups", tags=["Groups"])


# Health check endpoint
@app.get("/api/health", tags=["Health"])
async def health():
    """Check API health status."""
    return {
        "status": "healthy",
        "service": "TalentVerse API",
        "environment": settings.ENVIRONMENT,
    }


# Error handlers
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Global exception handler for unhandled errors."""
    logger.error(f"Unhandled exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "type": type(exc).__name__},
    )


# Static file serving
if (FRONTEND_DIST / "assets").exists():
    app.mount(
        "/assets",
        StaticFiles(directory=FRONTEND_DIST / "assets"),
        name="frontend-assets",
    )

UPLOADS_DIR = BASE_DIR / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True)
app.mount(
    "/uploads",
    StaticFiles(directory=UPLOADS_DIR),
    name="uploads",
)


# Frontend fallback (SPA routing)
@app.get("/{full_path:path}", include_in_schema=False)
async def serve_frontend(full_path: str):
    """Serve frontend build or return instructions if missing."""
    index_file = FRONTEND_DIST / "index.html"
    if index_file.exists():
        return FileResponse(index_file)

    return JSONResponse(
        status_code=503,
        content={
            "status": "frontend_build_missing",
            "message": "Run `npm run build` inside the Frontend folder, then restart the backend.",
        },
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level="debug" if settings.DEBUG else "info",
    )
