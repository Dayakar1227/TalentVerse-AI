"""
Jobs routes: list, create, apply, filter.
"""
from datetime import datetime
from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, Query, status
from bson import ObjectId

from config.database import get_db
from middleware.auth import get_current_user, get_current_recruiter
from models.schemas import JobCreate, JobPublic
from utils.helpers import serialize_doc

router = APIRouter()


def _job_public(doc: dict) -> dict:
    doc = serialize_doc(doc)
    doc["applicant_count"] = len(doc.pop("applicants", []))
    return doc


@router.get("/", response_model=list[dict])
async def list_jobs(
    category: str | None = None,
    search: str | None = None,
    type: str | None = None,
    location: str | None = None,
    limit: Annotated[int, Query(le=50)] = 20,
    skip: int = 0,
    db=Depends(get_db),
):
    query: dict = {"is_active": True}
    if category and category != "All":
        query["category"] = category
    if type:
        query["type"] = type
    if location:
        query["location"] = {"$regex": location, "$options": "i"}
    if search:
        query["$text"] = {"$search": search}

    cursor = db.jobs.find(query).skip(skip).limit(limit).sort("created_at", -1)
    return [_job_public(j) async for j in cursor]


@router.get("/{job_id}", response_model=dict)
async def get_job(job_id: str, db=Depends(get_db)):
    if not ObjectId.is_valid(job_id):
        raise HTTPException(status_code=400, detail="Invalid job ID")
    job = await db.jobs.find_one({"_id": ObjectId(job_id)})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return _job_public(job)


@router.post("/", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_job(
    payload: JobCreate,
    recruiter=Depends(get_current_recruiter),
    db=Depends(get_db),
):
    doc = payload.model_dump()
    doc["posted_by"] = str(recruiter["_id"])
    doc["applicants"] = []
    doc["created_at"] = datetime.utcnow()
    result = await db.jobs.insert_one(doc)
    job = await db.jobs.find_one({"_id": result.inserted_id})
    return _job_public(job)


@router.post("/{job_id}/apply", status_code=status.HTTP_200_OK)
async def apply_to_job(
    job_id: str,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    if not ObjectId.is_valid(job_id):
        raise HTTPException(status_code=400, detail="Invalid job ID")

    job = await db.jobs.find_one({"_id": ObjectId(job_id)})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    uid = str(current_user["_id"])
    trust = current_user.get("trust_score", 50)

    if trust < job.get("min_trust_score", 0):
        raise HTTPException(
            status_code=403,
            detail=f"Your trust score ({trust}) is below the required {job['min_trust_score']}",
        )

    if uid in job.get("applicants", []):
        raise HTTPException(status_code=409, detail="Already applied")

    await db.jobs.update_one({"_id": ObjectId(job_id)}, {"$addToSet": {"applicants": uid}})
    
    # Collect user profile data for recruiter
    user_profile = {
        "user_id": uid,
        "name": current_user.get("name", ""),
        "email": current_user.get("email", ""),
        "trust_score": trust,
        "trust_score_level": current_user.get("trust_score_level", "Newcomer"),
        "is_verified": current_user.get("is_verified", False),
        "portfolio_count": current_user.get("portfolio_count", 0),
        "roles": current_user.get("roles", []),
        "skills": current_user.get("skills", []),
        "location": current_user.get("location", ""),
        "avatar": current_user.get("avatar", ""),
    }
    
    # Save application record with user profile snapshot
    await db.job_applications.insert_one({
        "user_id": uid,
        "job_id": job_id,
        "status": "pending",
        "applied_at": datetime.utcnow(),
        "user_profile": user_profile,
    })
    return {"message": "Application submitted successfully", "user_profile": user_profile}


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_job(
    job_id: str,
    recruiter=Depends(get_current_recruiter),
    db=Depends(get_db),
):
    if not ObjectId.is_valid(job_id):
        raise HTTPException(status_code=400, detail="Invalid job ID")
    job = await db.jobs.find_one({"_id": ObjectId(job_id)})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job["posted_by"] != str(recruiter["_id"]):
        raise HTTPException(status_code=403, detail="Not your listing")
    await db.jobs.delete_one({"_id": ObjectId(job_id)})
