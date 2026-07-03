"""
Helper utilities: MongoDB document serialization, pagination.
"""
from bson import ObjectId
from models.schemas import UserPublic


def serialize_doc(doc: dict) -> dict:
    """Convert a raw MongoDB document to a JSON-safe dict."""
    result = {}
    for k, v in doc.items():
        if k == "_id":
            result["id"] = str(v)
        elif isinstance(v, ObjectId):
            result[k] = str(v)
        else:
            result[k] = v
    return result


def serialize_user(user: dict) -> UserPublic:
    """Build a UserPublic model from a raw MongoDB user document."""
    return UserPublic(
        id=str(user["_id"]),
        name=user["name"],
        email=user["email"],
        role=user["role"],
        roles=user.get("roles", []),
        interested_roles=user.get("interested_roles", []),
        gender=user.get("gender"),
        date_of_birth=user.get("date_of_birth"),
        avatar=user.get("avatar"),
        skills=user.get("skills", []),
        bio=user.get("bio"),
        location=user.get("location"),
        website=user.get("website"),
        trust_score=user.get("trust_score", 50.0),
        trust_score_level=user.get("trust_score_level", "Newcomer"),
        is_verified=user.get("is_verified", False),
        portfolio_count=user.get("portfolio_count", 0),
        created_at=user["created_at"],
    )
