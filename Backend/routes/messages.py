"""
Messaging routes: REST + WebSocket for real-time chat.
/api/messages/conversations  - list conversations
/api/messages/{user_id}      - get messages with a user
/api/messages/send           - send a message (REST fallback)
/ws/chat/{user_id}           - WebSocket real-time chat
"""
import logging
from datetime import datetime
from typing import Dict, Set

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect, Query
from pydantic import BaseModel

from config.database import get_db
from middleware.auth import get_current_user, get_db as get_db_ws
from utils.helpers import serialize_doc

logger = logging.getLogger(__name__)
router = APIRouter()


# ── WebSocket connection manager ──────────────────────────────────────────────
class ConnectionManager:
    def __init__(self):
        # user_id -> set of active websockets
        self.active: Dict[str, Set[WebSocket]] = {}

    async def connect(self, user_id: str, ws: WebSocket):
        await ws.accept()
        if user_id not in self.active:
            self.active[user_id] = set()
        self.active[user_id].add(ws)

    def disconnect(self, user_id: str, ws: WebSocket):
        if user_id in self.active:
            self.active[user_id].discard(ws)
            if not self.active[user_id]:
                del self.active[user_id]

    async def send_to_user(self, user_id: str, data: dict):
        sockets = self.active.get(user_id, set())
        dead = set()
        for ws in list(sockets):
            try:
                await ws.send_json(data)
            except Exception:
                dead.add(ws)
        for ws in dead:
            sockets.discard(ws)

    def is_online(self, user_id: str) -> bool:
        return bool(self.active.get(user_id))


manager = ConnectionManager()


# ── Pydantic models ───────────────────────────────────────────────────────────
class SendMessageRequest(BaseModel):
    to_user_id: str
    content: str


# ── Helpers ───────────────────────────────────────────────────────────────────
def _conv_id(a: str, b: str) -> str:
    """Deterministic conversation ID from two user IDs."""
    return "_".join(sorted([a, b]))


async def _get_or_create_conversation(db, user_a: str, user_b: str) -> dict:
    cid = _conv_id(user_a, user_b)
    conv = await db.conversations.find_one({"conversation_id": cid})
    if not conv:
        doc = {
            "conversation_id": cid,
            "participants": [user_a, user_b],
            "last_message": "",
            "last_message_at": datetime.utcnow(),
            "created_at": datetime.utcnow(),
        }
        result = await db.conversations.insert_one(doc)
        conv = await db.conversations.find_one({"_id": result.inserted_id})
    return conv


async def _enrich_conversation(db, conv: dict, current_user_id: str) -> dict:
    """Add other participant's name & avatar to conversation dict."""
    other_id = next((p for p in conv["participants"] if p != current_user_id), None)
    other = {}
    if other_id and ObjectId.is_valid(other_id):
        other = await db.users.find_one({"_id": ObjectId(other_id)}) or {}
    doc = serialize_doc(conv)
    doc["other_user_id"] = other_id or ""
    doc["other_user_name"] = other.get("name", "Unknown")
    doc["other_user_avatar"] = other.get("avatar", "")
    doc["other_user_role"] = other.get("role", "")
    return doc


# ── REST endpoints ────────────────────────────────────────────────────────────
@router.get("/conversations")
async def list_conversations(
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    """Return all conversations for the current user, sorted by last message."""
    uid = str(current_user["_id"])
    cursor = db.conversations.find(
        {"participants": uid}
    ).sort("last_message_at", -1)
    convs = await cursor.to_list(50)
    result = []
    for c in convs:
        enriched = await _enrich_conversation(db, c, uid)
        enriched["is_online"] = manager.is_online(enriched["other_user_id"])
        result.append(enriched)
    return result


@router.get("/{other_user_id}")
async def get_messages(
    other_user_id: str,
    limit: int = Query(50, ge=1, le=200),
    before: str | None = None,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    """Return paginated messages between current user and other_user_id."""
    uid = str(current_user["_id"])
    cid = _conv_id(uid, other_user_id)

    # Ensure conversation exists
    await _get_or_create_conversation(db, uid, other_user_id)

    query: dict = {"conversation_id": cid}
    if before and ObjectId.is_valid(before):
        query["_id"] = {"$lt": ObjectId(before)}

    cursor = db.messages.find(query).sort("created_at", -1).limit(limit)
    msgs = await cursor.to_list(limit)
    msgs.reverse()  # chronological order

    # Mark as read
    await db.messages.update_many(
        {"conversation_id": cid, "to_id": uid, "read": False},
        {"$set": {"read": True}},
    )

    return [serialize_doc(m) for m in msgs]


@router.post("/send")
async def send_message(
    payload: SendMessageRequest,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    """REST fallback for sending messages (WebSocket preferred)."""
    uid = str(current_user["_id"])
    to_id = payload.to_user_id
    content = payload.content.strip()

    if not content:
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    if not ObjectId.is_valid(to_id):
        raise HTTPException(status_code=400, detail="Invalid recipient ID")

    # Verify recipient exists
    recipient = await db.users.find_one({"_id": ObjectId(to_id)})
    if not recipient:
        raise HTTPException(status_code=404, detail="Recipient not found")

    cid = _conv_id(uid, to_id)
    now = datetime.utcnow()

    msg_doc = {
        "conversation_id": cid,
        "from_id": uid,
        "to_id": to_id,
        "content": content,
        "read": False,
        "created_at": now,
    }
    result = await db.messages.insert_one(msg_doc)
    msg = await db.messages.find_one({"_id": result.inserted_id})

    # Update conversation
    await db.conversations.update_one(
        {"conversation_id": cid},
        {"$set": {"last_message": content, "last_message_at": now}},
        upsert=True,
    )

    # Push to recipient via WebSocket if online
    msg_data = serialize_doc(msg)
    msg_data["sender_name"] = current_user.get("name", "")
    msg_data["sender_avatar"] = current_user.get("avatar", "")
    await manager.send_to_user(to_id, {"type": "message", **msg_data})

    return msg_data


@router.get("/unread/count")
async def unread_count(
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    """Count of unread messages for current user."""
    uid = str(current_user["_id"])
    count = await db.messages.count_documents({"to_id": uid, "read": False})
    return {"unread": count}


# ── WebSocket endpoint ────────────────────────────────────────────────────────
@router.websocket("/ws/{other_user_id}")
async def websocket_chat(
    other_user_id: str,
    ws: WebSocket,
    token: str = Query(...),
    db=Depends(get_db),
):
    """
    WebSocket endpoint for real-time messaging.
    Connect: ws://host/api/messages/ws/{other_user_id}?token=JWT
    Send JSON: {"content": "Hello!"}
    Receive JSON: {"type": "message", "from_id": "...", "content": "...", ...}
    """
    from jose import jwt, JWTError
    from config.settings import settings as app_settings

    # Authenticate via token query param
    try:
        payload = jwt.decode(token, app_settings.SECRET_KEY, algorithms=[app_settings.ALGORITHM])
        uid = payload.get("sub")
        if not uid:
            await ws.close(code=4001)
            return
        current_user = await db.users.find_one({"_id": ObjectId(uid)})
        if not current_user:
            await ws.close(code=4001)
            return
    except JWTError:
        await ws.close(code=4001)
        return

    uid = str(current_user["_id"])

    # Ensure conversation exists
    await _get_or_create_conversation(db, uid, other_user_id)

    await manager.connect(uid, ws)
    logger.info(f"WS connected: {uid} <-> {other_user_id}")

    try:
        while True:
            data = await ws.receive_json()
            content = (data.get("content") or "").strip()
            if not content:
                continue

            now = datetime.utcnow()
            msg_doc = {
                "conversation_id": _conv_id(uid, other_user_id),
                "from_id": uid,
                "to_id": other_user_id,
                "content": content,
                "read": False,
                "created_at": now,
            }
            result = await db.messages.insert_one(msg_doc)
            msg = await db.messages.find_one({"_id": result.inserted_id})

            # Update conversation
            await db.conversations.update_one(
                {"conversation_id": _conv_id(uid, other_user_id)},
                {"$set": {"last_message": content, "last_message_at": now}},
                upsert=True,
            )

            msg_data = serialize_doc(msg)
            msg_data["sender_name"] = current_user.get("name", "")
            msg_data["sender_avatar"] = current_user.get("avatar", "")
            msg_data["type"] = "message"

            # Echo back to sender
            await ws.send_json(msg_data)

            # Push to recipient if online
            await manager.send_to_user(other_user_id, msg_data)

    except WebSocketDisconnect:
        manager.disconnect(uid, ws)
        logger.info(f"WS disconnected: {uid}")
    except Exception as e:
        logger.error(f"WS error: {e}")
        manager.disconnect(uid, ws)
