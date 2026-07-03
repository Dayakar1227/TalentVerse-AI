"""
JWT creation, verification, and FastAPI dependency injection.
Secure authentication and authorization utilities.
"""
from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext

from config.database import get_db
from config.settings import settings

logger = logging.getLogger(__name__)

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# OAuth2 scheme for bearer token
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


# ── Password helpers ──────────────────────────────────────────────────────────
def hash_password(plain: str) -> str:
    """Hash a plain-text password using bcrypt."""
    normalized = _normalize_password(plain)
    return pwd_context.hash(normalized)


def verify_password(plain: str, hashed: str) -> bool:
    """Verify a plain-text password against its hash."""
    normalized = _normalize_password(plain)
    return pwd_context.verify(normalized, hashed)


def _normalize_password(plain: str) -> str:
    """Normalize long passwords for bcrypt compatibility.

    Bcrypt only supports up to 72 bytes. If a password exceeds that length,
    truncate it to avoid a runtime error and keep verification consistent.
    """
    encoded = plain.encode("utf-8")
    if len(encoded) > 72:
        return encoded[:72].decode("utf-8", errors="ignore")
    return plain


# ── Token helpers ─────────────────────────────────────────────────────────────
def create_access_token(
    data: dict, expires_delta: timedelta | None = None
) -> str:
    """
    Create a JWT access token.

    Args:
        data: Claims to encode (e.g., {"sub": user_id})
        expires_delta: Token expiration time (defaults to settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    Returns:
        Encoded JWT token as string
    """
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta
        or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode["exp"] = expire
    encoded_jwt = jwt.encode(
        to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM
    )
    return encoded_jwt


# ── Current user dependency ───────────────────────────────────────────────────
async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db=Depends(get_db),
):
    """
    Get the current authenticated user from JWT token.
    This dependency ensures only authorized requests proceed.
    """
    credentials_exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(
            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
        user_id: str | None = payload.get("sub")
        if not user_id:
            raise credentials_exc

    except JWTError as e:
        logger.warning(f"JWT validation failed: {str(e)}")
        raise credentials_exc

    from bson import ObjectId

    try:
        user = await db.users.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise credentials_exc
        return user
    except Exception as e:
        logger.error(f"User lookup failed: {str(e)}")
        raise credentials_exc


async def get_current_recruiter(current_user=Depends(get_current_user)):
    """
    Dependency to ensure current user is a recruiter.
    Use this for recruiter-only endpoints.
    """
    if current_user.get("role") != "RECRUITER":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This endpoint requires recruiter role",
        )
    return current_user


async def get_current_admin(current_user=Depends(get_current_user)):
    """
    Dependency to ensure current user is an admin.
    Use this for admin-only endpoints.
    """
    if current_user.get("role") != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This endpoint requires admin role",
        )
    return current_user
