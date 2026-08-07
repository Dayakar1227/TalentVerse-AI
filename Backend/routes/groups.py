"""
Group Chat routes for TalentVerse.
When users collaborate on a project, they form a group to communicate.

Endpoints:
  POST /api/groups/create              - Create a group (collab owner)
  GET  /api/groups/                    - List groups the current user is in
  GET  /api/groups/{group_id}          - Get group details + members
  POST /api/groups/{group_id}/join     - Join a group (by invite)
  POST /api/groups/{group_id}/messages - Send a message to the group
  GET  /api/groups/{group_id}/messages - Get group messages
  WS   /api/groups/ws/{group_id}       - Real-time group chat socket
"""
import logging
from datetime import datetime
from typing import Dict, Set

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect, Query
from pydantic import BaseModel

from config.database import get_db
from middleware.auth import get_current_user
from utils.helpers import serialize_doc

logger = logging.getLogger(__name__)
router = APIRouter()


# ── WebSocket connection manager (group rooms) ────────────────────────────────
class GroupConnectionManager:
    def __init__(self):
        # group_id -> set of (user_id, websocket) tuples
        self.rooms: Dict[str, Dict[str, Set[WebSocket]]] = {}

    async def connect(self, group_id: str, user_id: str, ws: WebSocket):
        await ws.accept()
        if group_id not in self.rooms:
            self.rooms[group_id] = {}
        if user_id not in self.rooms[group_id]:
            self.rooms[group_id][user_id] = set()
        self.rooms[group_id][user_id].add(ws)

    def disconnect(self, group_id: str, user_id: str, ws: WebSocket):
        if group_id in self.rooms and user_id in self.rooms[group_id]:
            self.rooms[group_id][user_id].discard(ws)
            if not self.rooms[group_id][user_id]:
                del self.rooms[group_id][user_id]

    async def broadcast(self, group_id: str, data: dict, exclude_user: str = None):
        room = self.rooms.get(group_id, {})
        for uid, sockets in list(room.items()):
            if uid == exclude_user:
                continue
            dead = set()
            for ws in list(sockets):
                try:
                    await ws.send_json(data)
                except Exception:
                    dead.add(ws)
            for ws in dead:
                sockets.discard(ws)

    def online_members(self, group_id: str) -> list[str]:
        return list(self.rooms.get(group_id, {}).keys())


group_manager = GroupConnectionManager()


# ── Pydantic models ───────────────────────────────────────────────────────────
class CreateGroupRequest(BaseModel):
    name: str
    description: str = ""
    collaboration_id: str = ""
    member_ids: list[str] = []


class SendGroupMessageRequest(BaseModel):
    content: str


# ── Helpers ───────────────────────────────────────────────────────────────────
async def _enrich_group(db, group: dict, current_user_id: str) -> dict:
    doc = serialize_doc(group)
    # Fetch member details
    member_ids = group.get("member_ids", [])
    members = []
    for mid in member_ids:
        if ObjectId.is_valid(mid):
            u = await db.users.find_one({"_id": ObjectId(mid)})
            if u:
                members.append({
                    "id": mid,
                    "name": u.get("name", ""),
                    "avatar": u.get("avatar", ""),
                    "role": u.get("role", ""),
                    "is_online": mid in group_manager.online_members(str(group.get("_id", ""))),
                })
    doc["members"] = members
    doc["member_count"] = len(members)
    return doc


# ── REST endpoints ────────────────────────────────────────────────────────────
@router.post("/create", status_code=201)
async def create_group(
    payload: CreateGroupRequest,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    uid = str(current_user["_id"])
    # Creator is always a member
    members = list({uid, *payload.member_ids})

    doc = {
        "name": payload.name.strip(),
        "description": payload.description.strip(),
        "collaboration_id": payload.collaboration_id,
        "created_by": uid,
        "member_ids": members,
        "last_message": "",
        "last_message_at": datetime.utcnow(),
        "created_at": datetime.utcnow(),
    }
    result = await db.groups.insert_one(doc)
    group = await db.groups.find_one({"_id": result.inserted_id})
    return await _enrich_group(db, group, uid)


@router.get("/")
async def list_groups(
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    uid = str(current_user["_id"])
    cursor = db.groups.find({"member_ids": uid}).sort("last_message_at", -1)
    groups = await cursor.to_list(50)
    result = []
    for g in groups:
        enriched = await _enrich_group(db, g, uid)
        enriched["online_count"] = len(group_manager.online_members(enriched["id"]))
        result.append(enriched)
    return result


@router.get("/{group_id}")
async def get_group(
    group_id: str,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    if not ObjectId.is_valid(group_id):
        raise HTTPException(status_code=400, detail="Invalid group ID")
    uid = str(current_user["_id"])
    group = await db.groups.find_one({"_id": ObjectId(group_id)})
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    if uid not in group.get("member_ids", []):
        raise HTTPException(status_code=403, detail="You are not a member of this group")
    return await _enrich_group(db, group, uid)


@router.post("/{group_id}/join")
async def join_group(
    group_id: str,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    if not ObjectId.is_valid(group_id):
        raise HTTPException(status_code=400, detail="Invalid group ID")
    uid = str(current_user["_id"])
    group = await db.groups.find_one({"_id": ObjectId(group_id)})
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    if uid not in group.get("member_ids", []):
        await db.groups.update_one(
            {"_id": ObjectId(group_id)},
            {"$addToSet": {"member_ids": uid}}
        )
    return {"ok": True, "group_id": group_id}


@router.post("/{group_id}/messages")
async def send_group_message(
    group_id: str,
    payload: SendGroupMessageRequest,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    if not ObjectId.is_valid(group_id):
        raise HTTPException(status_code=400, detail="Invalid group ID")
    uid = str(current_user["_id"])
    content = payload.content.strip()
    if not content:
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    group = await db.groups.find_one({"_id": ObjectId(group_id)})
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    if uid not in group.get("member_ids", []):
        raise HTTPException(status_code=403, detail="Not a member")

    now = datetime.utcnow()
    msg_doc = {
        "group_id": group_id,
        "from_id": uid,
        "sender_name": current_user.get("name", ""),
        "sender_avatar": current_user.get("avatar", ""),
        "content": content,
        "created_at": now,
    }
    result = await db.group_messages.insert_one(msg_doc)
    msg = await db.group_messages.find_one({"_id": result.inserted_id})

    # Update group last message
    await db.groups.update_one(
        {"_id": ObjectId(group_id)},
        {"$set": {"last_message": content, "last_message_at": now}}
    )

    msg_data = serialize_doc(msg)
    msg_data["type"] = "message"

    # Broadcast to all group members via WebSocket
    await group_manager.broadcast(group_id, msg_data, exclude_user=uid)

    return msg_data


@router.get("/{group_id}/messages")
async def get_group_messages(
    group_id: str,
    limit: int = Query(50, ge=1, le=200),
    before: str | None = None,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    if not ObjectId.is_valid(group_id):
        raise HTTPException(status_code=400, detail="Invalid group ID")
    uid = str(current_user["_id"])

    group = await db.groups.find_one({"_id": ObjectId(group_id)})
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    if uid not in group.get("member_ids", []):
        raise HTTPException(status_code=403, detail="Not a member")

    query: dict = {"group_id": group_id}
    if before and ObjectId.is_valid(before):
        query["_id"] = {"$lt": ObjectId(before)}

    cursor = db.group_messages.find(query).sort("created_at", -1).limit(limit)
    msgs = await cursor.to_list(limit)
    msgs.reverse()
    return [serialize_doc(m) for m in msgs]


# ── WebSocket endpoint ────────────────────────────────────────────────────────
@router.websocket("/ws/{group_id}")
async def websocket_group_chat(
    group_id: str,
    ws: WebSocket,
    token: str = Query(...),
    db=Depends(get_db),
):
    from jose import jwt, JWTError
    from config.settings import settings as app_settings

    # Authenticate
    try:
        payload = jwt.decode(token, app_settings.SECRET_KEY, algorithms=[app_settings.ALGORITHM])
        uid = payload.get("sub")
        if not uid:
            await ws.close(code=4001); return
        current_user = await db.users.find_one({"_id": ObjectId(uid)})
        if not current_user:
            await ws.close(code=4001); return
    except JWTError:
        await ws.close(code=4001); return

    uid = str(current_user["_id"])

    # Verify membership
    if not ObjectId.is_valid(group_id):
        await ws.close(code=4003); return
    group = await db.groups.find_one({"_id": ObjectId(group_id)})
    if not group or uid not in group.get("member_ids", []):
        await ws.close(code=4003); return

    await group_manager.connect(group_id, uid, ws)

    # Announce join
    await group_manager.broadcast(group_id, {
        "type": "user_joined",
        "user_id": uid,
        "user_name": current_user.get("name", ""),
    }, exclude_user=uid)

    try:
        while True:
            data = await ws.receive_json()
            content = (data.get("content") or "").strip()
            if not content:
                continue

            now = datetime.utcnow()
            msg_doc = {
                "group_id": group_id,
                "from_id": uid,
                "sender_name": current_user.get("name", ""),
                "sender_avatar": current_user.get("avatar", ""),
                "content": content,
                "created_at": now,
            }
            result = await db.group_messages.insert_one(msg_doc)
            msg = await db.group_messages.find_one({"_id": result.inserted_id})

            await db.groups.update_one(
                {"_id": ObjectId(group_id)},
                {"$set": {"last_message": content, "last_message_at": now}}
            )

            msg_data = serialize_doc(msg)
            msg_data["type"] = "message"

            # Echo to sender
            await ws.send_json(msg_data)
            # Broadcast to others
            await group_manager.broadcast(group_id, msg_data, exclude_user=uid)

    except WebSocketDisconnect:
        group_manager.disconnect(group_id, uid, ws)
        await group_manager.broadcast(group_id, {
            "type": "user_left",
            "user_id": uid,
            "user_name": current_user.get("name", ""),
        })
    except Exception as e:
        logger.error(f"Group WS error: {e}")
        group_manager.disconnect(group_id, uid, ws)
