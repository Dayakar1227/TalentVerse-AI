"""
Pydantic v2 models for TalentVerse.
Each model mirrors a MongoDB collection document.
"""
from __future__ import annotations
from datetime import datetime
from enum import Enum
from typing import Annotated, Any
from bson import ObjectId
from pydantic import BaseModel, EmailStr, Field, field_validator


# ── ObjectId helper ─────────────────────────────────────────────────────────
class PyObjectId(str):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v: Any) -> str:
        if isinstance(v, ObjectId):
            return str(v)
        if ObjectId.is_valid(str(v)):
            return str(v)
        raise ValueError(f"Not a valid ObjectId: {v}")

    @classmethod
    def __get_pydantic_core_schema__(cls, source_type, handler):
        from pydantic_core import core_schema
        return core_schema.no_info_plain_validator_function(cls.validate)


# ── Enums ────────────────────────────────────────────────────────────────────
class UserRole(str, Enum):
    CREATIVE = "CREATIVE"
    RECRUITER = "RECRUITER"
    ADMIN = "ADMIN"


class JobType(str, Enum):
    FULL_TIME = "Full-time"
    CONTRACT = "Contract"
    FREELANCE = "Freelance"
    INTERNSHIP = "Internship"


class BudgetType(str, Enum):
    PASSION_PROJECT = "Passion Project"
    SPLIT = "Split"
    LOW_BUDGET = "Low Budget"
    PAID = "Paid"


class VerificationStatus(str, Enum):
    PENDING = "pending"
    VERIFIED = "verified"
    REJECTED = "rejected"


# ── User ─────────────────────────────────────────────────────────────────────
class UserBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    role: UserRole = UserRole.CREATIVE
    roles: list[str] = []
    interested_roles: list[str] = []
    gender: str | None = None
    date_of_birth: str | None = None
    avatar: str | None = None
    skills: list[str] = []
    bio: str | None = None
    location: str | None = None
    website: str | None = None


class UserCreate(UserBase):
    password: str = Field(..., min_length=8)


class UserUpdate(BaseModel):
    name: str | None = None
    roles: list[str] | None = None
    interested_roles: list[str] | None = None
    gender: str | None = None
    date_of_birth: str | None = None
    avatar: str | None = None
    skills: list[str] | None = None
    bio: str | None = None
    location: str | None = None
    website: str | None = None


class UserInDB(UserBase):
    id: PyObjectId = Field(alias="_id")
    hashed_password: str
    trust_score: float = 50.0
    trust_score_level: str = "Newcomer"
    is_verified: bool = False
    portfolio_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


class UserPublic(UserBase):
    id: str
    trust_score: float
    trust_score_level: str
    is_verified: bool
    portfolio_count: int
    created_at: datetime

    model_config = {"populate_by_name": True}


# ── Auth ─────────────────────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserPublic


# ── Job ──────────────────────────────────────────────────────────────────────
class JobBase(BaseModel):
    title: str = Field(..., min_length=3, max_length=150)
    company: str
    company_id: str
    location: str
    salary: str
    type: JobType = JobType.FULL_TIME
    category: str
    min_trust_score: float = Field(0, ge=0, le=100)
    description: str | None = None
    requirements: list[str] = []
    is_active: bool = True


class JobCreate(JobBase):
    pass


class JobInDB(JobBase):
    id: PyObjectId = Field(alias="_id")
    posted_by: str  # user_id of recruiter
    applicants: list[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


class JobPublic(JobBase):
    id: str
    posted_by: str
    applicant_count: int = 0
    created_at: datetime

    model_config = {"populate_by_name": True}


# ── Portfolio ─────────────────────────────────────────────────────────────────
class PortfolioItemBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=150)
    category: str
    description: str | None = None
    tags: list[str] = []


class PortfolioItemCreate(PortfolioItemBase):
    pass


class PortfolioItemInDB(PortfolioItemBase):
    id: PyObjectId = Field(alias="_id")
    user_id: str
    image_url: str
    file_key: str  # Cloudinary public_id / S3 key
    verification_status: VerificationStatus = VerificationStatus.PENDING
    verification_id: str | None = None     # e.g. TV-92842-VRF
    trust_score_boost: float = 0.0
    views: int = 0
    likes: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


class PortfolioItemPublic(PortfolioItemBase):
    id: str
    user_id: str
    image_url: str
    verification_status: VerificationStatus
    verification_id: str | None
    trust_score_boost: float
    views: int
    likes: int
    created_at: datetime

    model_config = {"populate_by_name": True}


# ── Collaboration ─────────────────────────────────────────────────────────────
class CollaborationBase(BaseModel):
    title: str = Field(..., min_length=5, max_length=200)
    description: str
    location: str
    roles_needed: list[str] = Field(..., min_length=1)
    budget_type: BudgetType = BudgetType.PASSION_PROJECT
    category: str
    is_open: bool = True


class CollaborationCreate(CollaborationBase):
    pass


class CollaborationInDB(CollaborationBase):
    id: PyObjectId = Field(alias="_id")
    creator_id: str
    creator_name: str
    creator_avatar: str | None = None
    interested_users: list[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


class CollaborationPublic(CollaborationBase):
    id: str
    creator_id: str
    creator_name: str
    creator_avatar: str | None
    interested_count: int = 0
    created_at: datetime

    model_config = {"populate_by_name": True}


# ── Company ───────────────────────────────────────────────────────────────────
class CompanyBase(BaseModel):
    name: str
    logo: str | None = None
    banner: str | None = None
    mission: str | None = None
    description: str | None = None
    industry: str | None = None
    size: str | None = None
    website: str | None = None
    location: str | None = None


class CompanyInDB(CompanyBase):
    id: PyObjectId = Field(alias="_id")
    owner_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


class CompanyPublic(CompanyBase):
    id: str
    created_at: datetime

    model_config = {"populate_by_name": True}
