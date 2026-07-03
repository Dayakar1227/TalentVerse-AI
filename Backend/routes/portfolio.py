"""
Portfolio routes: upload file, AI verification simulation, list, delete.
"""
import uuid
import os
from datetime import datetime
from pathlib import Path

import cloudinary
import cloudinary.uploader
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from bson import ObjectId
from dotenv import load_dotenv

from config.database import get_db
from middleware.auth import get_current_user
from utils.helpers import serialize_doc
from utils.trust_score import recalculate_trust_score

load_dotenv()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
)

router = APIRouter()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "video/mp4"}
MAX_FILE_SIZE = 500 * 1024 * 1024  # 500 MB
UPLOAD_DIR = Path(__file__).resolve().parents[1] / "uploads" / "portfolio"


def _has_cloudinary_config() -> bool:
    values = [
        os.getenv("CLOUDINARY_CLOUD_NAME"),
        os.getenv("CLOUDINARY_API_KEY"),
        os.getenv("CLOUDINARY_API_SECRET"),
    ]
    return all(values) and not any(str(value).startswith("<") for value in values)


def _save_local_file(data: bytes, filename: str, content_type: str) -> tuple[str, str]:
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    suffix = Path(filename or "").suffix.lower()
    if not suffix:
        suffix = ".mp4" if content_type == "video/mp4" else ".jpg"

    file_key = f"{uuid.uuid4().hex}{suffix}"
    target = UPLOAD_DIR / file_key
    target.write_bytes(data)
    return f"/uploads/portfolio/{file_key}", file_key


@router.get("/", response_model=list[dict])
async def list_portfolio(
    user_id: str | None = None,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    target_id = user_id if user_id else str(current_user["_id"])
    cursor = db.portfolio.find({"user_id": target_id}).sort("created_at", -1)
    return [serialize_doc(p) async for p in cursor]


@router.get("/public/{user_id}", response_model=list[dict])
async def list_public_portfolio(user_id: str, db=Depends(get_db)):
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="Invalid user ID")

    cursor = db.portfolio.find({"user_id": user_id}).sort("created_at", -1)
    return [serialize_doc(p) async for p in cursor]


@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_portfolio(
    title: str = Form(...),
    category: str = Form(...),
    description: str = Form(""),
    tags: str = Form(""),        # comma-separated
    file: UploadFile = File(...),
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    # Validate content type
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=415, detail=f"Unsupported file type: {file.content_type}")

    # Read file bytes (size guard)
    data = await file.read()
    if len(data) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File exceeds 500 MB limit")

    if _has_cloudinary_config():
        try:
            folder = f"talentverse/{current_user['_id']}"
            upload_result = cloudinary.uploader.upload(
                data,
                folder=folder,
                resource_type="auto",
                public_id=f"{uuid.uuid4().hex}",
            )
            image_url = upload_result["secure_url"]
            file_key = upload_result["public_id"]
        except Exception:
            image_url, file_key = _save_local_file(data, file.filename, file.content_type)
    else:
        image_url, file_key = _save_local_file(data, file.filename, file.content_type)

    # Simulate AI verification (replace with real model call)
    verification_id = f"TV-{uuid.uuid4().hex[:5].upper()}-VRF"
    trust_boost = _simulate_ai_verification(file.content_type)

    doc = {
        "user_id": str(current_user["_id"]),
        "title": title,
        "category": category,
        "description": description,
        "tags": [t.strip() for t in tags.split(",") if t.strip()],
        "image_url": image_url,
        "file_key": file_key,
        "verification_status": "verified",
        "verification_id": verification_id,
        "trust_score_boost": trust_boost,
        "views": 0,
        "likes": 0,
        "created_at": datetime.utcnow(),
    }
    result = await db.portfolio.insert_one(doc)

    # Update user trust score + portfolio count
    await recalculate_trust_score(str(current_user["_id"]), db)

    item = await db.portfolio.find_one({"_id": result.inserted_id})
    return serialize_doc(item)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_portfolio_item(
    item_id: str,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    if not ObjectId.is_valid(item_id):
        raise HTTPException(status_code=400, detail="Invalid item ID")
    item = await db.portfolio.find_one({"_id": ObjectId(item_id)})
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    if item["user_id"] != str(current_user["_id"]):
        raise HTTPException(status_code=403, detail="Not your portfolio item")

    # Remove from Cloudinary
    try:
        cloudinary.uploader.destroy(item["file_key"], resource_type="auto")
    except Exception:
        pass  # don't block deletion on CDN errors

    await db.portfolio.delete_one({"_id": ObjectId(item_id)})
    await recalculate_trust_score(str(current_user["_id"]), db)


# ── Helpers ────────────────────────────────────────────────────────────────────
def _simulate_ai_verification(content_type: str) -> float:
    """Returns a trust-score boost. Replace with real AI pipeline."""
    return 2.4 if content_type.startswith("image") else 3.2
