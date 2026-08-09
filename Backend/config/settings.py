"""
Application settings and configuration management.
Uses pydantic-settings for validation and type safety.
"""
import logging
from pathlib import Path
from typing import Optional

from pydantic_settings import BaseSettings

# Always resolve .env relative to this file's directory (Backend/)
_ENV_FILE = Path(__file__).resolve().parent.parent / ".env"


class Settings(BaseSettings):
    """Application configuration from environment variables."""

    # Application
    APP_NAME: str = "TalentVerse API"
    ENVIRONMENT: str = "production"
    DEBUG: bool = False

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # Database
    MONGODB_URI: Optional[str] = None
    DB_NAME: str = "Talentverse"

    # JWT
    SECRET_KEY: str = "dev-secret-key-change-me"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080  # 7 days

    # Cloudinary
    CLOUDINARY_CLOUD_NAME: Optional[str] = None
    CLOUDINARY_API_KEY: Optional[str] = None
    CLOUDINARY_API_SECRET: Optional[str] = None

    # CORS
    FRONTEND_URL: Optional[str] = None
    ALLOWED_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://talentverse-ai.vercel.app",
        "https://talent-verse-ai.vercel.app",
        "https://*.vercel.app",
    ]

    model_config = {
        "env_file": str(_ENV_FILE),
        "env_file_encoding": "utf-8",
        "case_sensitive": True,
        "env_parse_json": True,   # allows JSON arrays in .env for list fields
    }

    def get_logger(self, name: str) -> logging.Logger:
        """Get a configured logger instance."""
        logger = logging.getLogger(name)
        if not logger.handlers:
            handler = logging.StreamHandler()
            formatter = logging.Formatter(
                "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
            )
            handler.setFormatter(formatter)
            logger.addHandler(handler)
            logger.setLevel(
                logging.DEBUG if self.DEBUG else logging.INFO
            )
        return logger


settings = Settings()
