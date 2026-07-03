"""
Auth routes: /api/auth/register, /api/auth/login, /api/auth/me
"""
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from bson import ObjectId

from config.database import get_db
from middleware.auth import hash_password, verify_password, create_access_token, get_current_user
from models.schemas import UserCreate, LoginRequest, Token, UserPublic
from utils.helpers import serialize_user

router = APIRouter()


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register(payload: UserCreate, db=Depends(get_db)):
    existing = await db.users.find_one({"email": payload.email})
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")

    doc = payload.model_dump()
    doc["hashed_password"] = hash_password(doc.pop("password"))
    doc["trust_score"] = 50.0
    doc["trust_score_level"] = "Newcomer"
    doc["is_verified"] = False
    doc["portfolio_count"] = 0
    doc["created_at"] = datetime.utcnow()
    doc["updated_at"] = datetime.utcnow()

    result = await db.users.insert_one(doc)
    user = await db.users.find_one({"_id": result.inserted_id})

    token = create_access_token({"sub": str(result.inserted_id)})
    return Token(access_token=token, user=serialize_user(user))


@router.post("/login", response_model=Token)
async def login(payload: LoginRequest, db=Depends(get_db)):
    user = await db.users.find_one({"email": payload.email})
    if not user or not verify_password(payload.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": str(user["_id"])})
    return Token(access_token=token, user=serialize_user(user))


@router.get("/me", response_model=UserPublic)
async def me(current_user=Depends(get_current_user)):
    return serialize_user(current_user)
