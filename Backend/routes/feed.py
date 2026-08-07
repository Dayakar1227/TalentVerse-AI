"""
Feed route: /api/feed
Returns paginated portfolio items from all users (public home feed).
"""
from fastapi import APIRouter, Depends, Query
from bson import ObjectId

from config.database import get_db
from middleware.auth import get_current_user
from utils.helpers import serialize_doc

router = APIRouter()


@router.get("/", response_model=list[dict])
async def get_feed(
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=48),
    category: str | None = None,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    """
    Returns a paginated feed of portfolio items from all users.
    Sorted by created_at descending (newest first).
    Each item is enriched with the creator's name and avatar.
    """
    skip = (page - 1) * limit

    # Build filter
    query: dict = {}
    if category and category.lower() != "all":
        query["category"] = category

    # Fetch portfolio items
    cursor = db.portfolio.find(query).sort("created_at", -1).skip(skip).limit(limit)
    items = await cursor.to_list(limit)

    # Collect unique user ids
    user_ids = list({item["user_id"] for item in items if item.get("user_id")})
    users_cursor = db.users.find({"_id": {"$in": [ObjectId(uid) for uid in user_ids if ObjectId.is_valid(uid)]}})
    users_list = await users_cursor.to_list(len(user_ids))
    user_map = {str(u["_id"]): u for u in users_list}

    # Enrich each item
    result = []
    for item in items:
        doc = serialize_doc(item)
        creator = user_map.get(item.get("user_id", ""), {})
        doc["creator_name"] = creator.get("name", "Anonymous")
        doc["creator_avatar"] = creator.get("avatar", "")
        doc["creator_id"] = item.get("user_id", "")
        doc["creator_trust_level"] = creator.get("trust_score_level", "Newcomer")
        result.append(doc)

    return result


@router.post("/{item_id}/like")
async def like_item(
    item_id: str,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    """Toggle like on a feed item."""
    if not ObjectId.is_valid(item_id):
        return {"liked": False, "likes": 0}

    item = await db.portfolio.find_one({"_id": ObjectId(item_id)})
    if not item:
        return {"liked": False, "likes": 0}

    likes = item.get("likes", 0)
    # Simple increment (no user-level dedup for now)
    new_likes = likes + 1
    await db.portfolio.update_one(
        {"_id": ObjectId(item_id)},
        {"$inc": {"likes": 1}}
    )
    return {"liked": True, "likes": new_likes}


@router.post("/{item_id}/view")
async def record_view(
    item_id: str,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    """Record a view on a feed item."""
    if not ObjectId.is_valid(item_id):
        return {"ok": False}
    await db.portfolio.update_one(
        {"_id": ObjectId(item_id)},
        {"$inc": {"views": 1}}
    )
    return {"ok": True}
