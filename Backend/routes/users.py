"""
User routes: profile, dashboard stats, trust score history.
"""
from datetime import datetime
import os
import uuid
from pathlib import Path

import cloudinary
import cloudinary.uploader
from fastapi import APIRouter, Depends, HTTPException
from fastapi import File, UploadFile, status
from bson import ObjectId
from dotenv import load_dotenv

from config.database import get_db
from middleware.auth import get_current_user
from models.schemas import UserPublic, UserUpdate
from utils.helpers import serialize_user

load_dotenv()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
)

router = APIRouter()

AVATAR_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_AVATAR_SIZE = 5 * 1024 * 1024
AVATAR_DIR = Path(__file__).resolve().parents[1] / "uploads" / "avatars"


def _has_cloudinary_config() -> bool:
    values = [
        os.getenv("CLOUDINARY_CLOUD_NAME"),
        os.getenv("CLOUDINARY_API_KEY"),
        os.getenv("CLOUDINARY_API_SECRET"),
    ]
    return all(values) and not any(str(value).startswith("<") for value in values)


def _save_local_avatar(data: bytes, filename: str, content_type: str) -> str:
    AVATAR_DIR.mkdir(parents=True, exist_ok=True)
    suffix = Path(filename or "").suffix.lower()
    if not suffix:
        suffix = ".png" if content_type == "image/png" else ".jpg"

    file_key = f"{uuid.uuid4().hex}{suffix}"
    target = AVATAR_DIR / file_key
    target.write_bytes(data)
    return f"/uploads/avatars/{file_key}"


@router.get("/dashboard", summary="Dashboard stats for logged-in user")
async def dashboard(current_user=Depends(get_current_user), db=Depends(get_db)):
    uid = str(current_user["_id"])

    portfolio_count = await db.portfolio.count_documents({"user_id": uid})
    pending_jobs = await db.job_applications.count_documents({"user_id": uid, "status": "pending"})

    # Weekly view aggregation for chart
    pipeline = [
        {"$match": {"user_id": uid}},
        {"$group": {"_id": {"$dayOfWeek": "$created_at"}, "views": {"$sum": "$views"}}},
        {"$sort": {"_id": 1}},
    ]
    chart_raw = await db.portfolio.aggregate(pipeline).to_list(7)
    day_map = {1: "Sun", 2: "Mon", 3: "Tue", 4: "Wed", 5: "Thu", 6: "Fri", 7: "Sat"}
    chart_data = [{"name": day_map.get(d["_id"], "?"), "views": d["views"]} for d in chart_raw]

    return {
        "trust_score": current_user.get("trust_score", 50),
        "trust_score_level": current_user.get("trust_score_level", "Newcomer"),
        "portfolio_count": portfolio_count,
        "pending_applications": pending_jobs,
        "chart_data": chart_data,
    }


@router.get("/notifications", summary="Notifications for logged-in user")
async def notifications(current_user=Depends(get_current_user), db=Depends(get_db)):
    uid = str(current_user["_id"])
    last_read_at = current_user.get("notifications_read_at")
    now = datetime.utcnow()
    items = []

    portfolio_count = await db.portfolio.count_documents({"user_id": uid})
    pending_jobs = await db.job_applications.count_documents({"user_id": uid, "status": "pending"})
    recent_upload = await db.portfolio.find_one({"user_id": uid}, sort=[("created_at", -1)])

    if not current_user.get("gender") or not current_user.get("date_of_birth"):
        items.append({
            "id": "complete-profile",
            "title": "Complete your profile details",
            "message": "Add gender, DOB, roles, and interested roles so coworkers see a complete profile.",
            "created_at": current_user.get("updated_at", now),
            "type": "profile",
        })

    if portfolio_count == 0:
        items.append({
            "id": "first-upload",
            "title": "Upload your first portfolio item",
            "message": "A verified upload makes your shared profile more useful.",
            "created_at": current_user.get("created_at", now),
            "type": "portfolio",
        })

    if recent_upload:
        items.append({
            "id": f"portfolio-{recent_upload['_id']}",
            "title": "Portfolio is ready to share",
            "message": f"{recent_upload.get('title', 'Your latest work')} is visible on your public profile.",
            "created_at": recent_upload.get("created_at", now),
            "type": "portfolio",
        })

    if pending_jobs:
        items.append({
            "id": "pending-applications",
            "title": f"{pending_jobs} job application pending",
            "message": "Check your jobs area for application updates.",
            "created_at": now,
            "type": "jobs",
        })

    def timestamp(item):
        value = item.get("created_at")
        return value if isinstance(value, datetime) else now

    items.sort(key=timestamp, reverse=True)
    unread_count = sum(1 for item in items if not last_read_at or timestamp(item) > last_read_at)

    return {
        "unread_count": unread_count,
        "items": [
            {
                **item,
                "created_at": timestamp(item).isoformat(),
                "is_read": bool(last_read_at and timestamp(item) <= last_read_at),
            }
            for item in items
        ],
    }


@router.post("/notifications/read")
async def mark_notifications_read(current_user=Depends(get_current_user), db=Depends(get_db)):
    read_at = datetime.utcnow()
    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"notifications_read_at": read_at, "updated_at": read_at}},
    )
    return {"ok": True, "read_at": read_at.isoformat()}


@router.post("/me/avatar", response_model=UserPublic, status_code=status.HTTP_200_OK)
async def upload_avatar(
    file: UploadFile = File(...),
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    if file.content_type not in AVATAR_TYPES:
        raise HTTPException(status_code=415, detail=f"Unsupported avatar type: {file.content_type}")

    data = await file.read()
    if len(data) > MAX_AVATAR_SIZE:
        raise HTTPException(status_code=413, detail="Avatar must be 5 MB or smaller")

    if _has_cloudinary_config():
        try:
            upload_result = cloudinary.uploader.upload(
                data,
                folder=f"talentverse/avatars/{current_user['_id']}",
                resource_type="image",
                public_id=uuid.uuid4().hex,
                overwrite=True,
            )
            avatar_url = upload_result["secure_url"]
        except Exception:
            avatar_url = _save_local_avatar(data, file.filename, file.content_type)
    else:
        avatar_url = _save_local_avatar(data, file.filename, file.content_type)

    updated_at = datetime.utcnow()
    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"avatar": avatar_url, "updated_at": updated_at}},
    )
    updated = await db.users.find_one({"_id": current_user["_id"]})
    return serialize_user(updated)


@router.get("/search/users")
async def search_users(
    q: str,
    limit: int = 10,
    db=Depends(get_db),
):
    """Search users by name, role, or craft."""
    if not q or len(q) < 2:
        return []
    pattern = {"$regex": q, "$options": "i"}
    cursor = db.users.find({
        "$or": [{"name": pattern}, {"roles": pattern}, {"bio": pattern}, {"location": pattern}]
    }).limit(limit)
    users = [serialize_user(u) for u in await cursor.to_list(limit)]
    return users


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
async def delete_account(
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    """Permanently delete the current user's account and all their data."""
    uid = current_user["_id"]
    uid_str = str(uid)
    # Delete all user data
    await db.users.delete_one({"_id": uid})
    await db.portfolio.delete_many({"user_id": uid_str})
    await db.collaborations.delete_many({"creator_id": uid_str})
    await db.job_applications.delete_many({"user_id": uid_str})
    await db.conversations.delete_many({"participants": uid_str})
    await db.messages.delete_many({"$or": [{"from_id": uid_str}, {"to_id": uid_str}]})


@router.get("/{user_id}", response_model=UserPublic)
async def get_user(user_id: str, db=Depends(get_db)):
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="Invalid user ID")
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return serialize_user(user)


@router.patch("/me", response_model=UserPublic)
async def update_profile(
    payload: UserUpdate,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")

    updates["updated_at"] = datetime.utcnow()
    await db.users.update_one({"_id": current_user["_id"]}, {"$set": updates})
    updated = await db.users.find_one({"_id": current_user["_id"]})
    return serialize_user(updated)
