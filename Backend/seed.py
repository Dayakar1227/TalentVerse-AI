"""
Seed script – populates MongoDB Atlas with TalentVerse demo data.
Run once:  python seed.py
"""
import asyncio
import os
from datetime import datetime

from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from dotenv import load_dotenv

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI", "")
DB_NAME = os.getenv("DB_NAME", "talentverse")
pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")


COMPANIES = [
    {"slug": "c1", "name": "Creative India Labs",   "logo": "https://picsum.photos/seed/ci/200/200",  "banner": "https://picsum.photos/seed/ci_banner/1200/400",  "mission": "Empowering Bharat with world-class visual storytelling.", "description": "Creative India Labs is Mumbai's premier agency for commercial photography.", "industry": "Advertising & Marketing", "size": "100-200 Employees", "website": "https://creativeindialabs.in",  "location": "Mumbai, India"},
    {"slug": "c2", "name": "Desi Reels Productions", "logo": "https://picsum.photos/seed/dr/200/200",  "banner": "https://picsum.photos/seed/dr_banner/1200/400",  "mission": "The future of Indian OTT and digital content.",           "description": "Based in Bengaluru, digital-first production house.",              "industry": "Media Production",        "size": "50-100 Employees",  "website": "https://desireels.com",        "location": "Bengaluru, India"},
    {"slug": "c3", "name": "Delhi Design House",     "logo": "https://picsum.photos/seed/ddh/200/200", "banner": "https://picsum.photos/seed/ddh_banner/1200/400", "mission": "Crafting luxury visual identities for the modern India.",  "description": "Premium branding for lifestyle and fashion brands.",              "industry": "Design Services",         "size": "20-50 Employees",   "website": "https://delhidesignhouse.in",  "location": "New Delhi, India"},
    {"slug": "c4", "name": "Hyderabad Motion Tech",  "logo": "https://picsum.photos/seed/hmt/200/200", "banner": "https://picsum.photos/seed/hmt_banner/1200/400", "mission": "Pioneering VFX and post-production for Indian cinema.",    "description": "Specialized post-production studio in Hitech City.",             "industry": "Entertainment",           "size": "40-80 Employees",   "website": "https://hyderabadmotion.io",  "location": "Hyderabad, India"},
]

JOBS_TEMPLATE = [
    {"title": "Senior Commercial Photographer", "company": "Creative India Labs",    "company_slug": "c1", "location": "Mumbai (Andheri)",  "salary": "₹15L - ₹25L PA",    "type": "Full-time", "category": "Photography",   "min_trust_score": 85},
    {"title": "Video Editor (OTT Series)",       "company": "Desi Reels Productions", "company_slug": "c2", "location": "Bengaluru",         "salary": "₹80k - ₹1.2L /mo",  "type": "Contract",  "category": "Video Edit",    "min_trust_score": 70},
    {"title": "Art Director",                    "company": "Delhi Design House",     "company_slug": "c3", "location": "New Delhi",          "salary": "₹18L - ₹30L PA",    "type": "Full-time", "category": "Direction",     "min_trust_score": 90},
    {"title": "Product Colorist",                "company": "Hyderabad Motion Tech",  "company_slug": "c4", "location": "Remote",             "salary": "₹3,500 /hr",         "type": "Freelance", "category": "Video Edit",    "min_trust_score": 80},
    {"title": "Scriptwriter (Vernacular)",        "company": "Desi Reels Productions", "company_slug": "c2", "location": "Chennai",            "salary": "₹6L - ₹10L PA",     "type": "Contract",  "category": "Story Writing", "min_trust_score": 75},
    {"title": "Assistant Film Director",          "company": "Delhi Design House",     "company_slug": "c3", "location": "Mumbai",             "salary": "₹12L+ PA",           "type": "Full-time", "category": "Direction",     "min_trust_score": 85},
]

COLLABS_TEMPLATE = [
    {"title": 'Short Film: "The Tea Stall"',    "creator_name": "Arjun Mehra",   "creator_avatar": "https://picsum.photos/seed/arjun/100",  "location": "Andheri West, Mumbai",     "roles_needed": ["Director", "Cinematographer", "Editor"],    "budget_type": "Passion Project", "description": "Looking for a small crew to film a heart-touching story at a local tea stall.", "category": "Film"},
    {"title": "Street Photography: Cubbon Park", "creator_name": "Priya Sharma",  "creator_avatar": "https://picsum.photos/seed/priya/100",  "location": "Bengaluru",                "roles_needed": ["Photographer", "Stylist"],                   "budget_type": "Split",           "description": "Planning a Sunday morning photowalk at Cubbon Park.", "category": "Photography"},
    {"title": "Indie Pop Music Video",            "creator_name": "Rohan Gupta",   "creator_avatar": "https://picsum.photos/seed/rohan/100",  "location": "Hauz Khas Village, Delhi", "roles_needed": ["Lighting Tech", "Editor"],                   "budget_type": "Low Budget",      "description": "Shooting a music video for a new indie artist.", "category": "Video"},
    {"title": "Experimental Theatre Doc",         "creator_name": "Ishaan Reddy",  "creator_avatar": "https://picsum.photos/seed/ishaan/100", "location": "Hyderabad",                "roles_needed": ["Sound Engineer", "Cameraman"],               "budget_type": "Passion Project", "description": "Documenting the rehearsal of a local Telugu theatre group.", "category": "Film"},
]

DEMO_USER = {
    "name": "Dayakar",
    "email": "dayakar@talentverse.com",
    "password": "password123",
    "role": "CREATIVE",
    "avatar": "https://picsum.photos/seed/dayakar/150",
    "skills": ["Photography", "Lightroom", "Branding"],
    "trust_score": 88.0,
    "trust_score_level": "Expert",
}


async def seed():
    client = AsyncIOMotorClient(MONGODB_URI)
    db = client[DB_NAME]

    print("🌱  Seeding TalentVerse …")

    # ── Companies ────────────────────────────────────────────────────────────
    slug_to_id: dict = {}
    for c in COMPANIES:
        slug = c.pop("slug")
        c["created_at"] = datetime.utcnow()
        c["owner_id"] = "seed"
        existing = await db.companies.find_one({"name": c["name"]})
        if existing:
            slug_to_id[slug] = str(existing["_id"])
        else:
            r = await db.companies.insert_one(c)
            slug_to_id[slug] = str(r.inserted_id)
    print(f"  ✅  {len(COMPANIES)} companies")

    # ── Demo user ─────────────────────────────────────────────────────────────
    existing_user = await db.users.find_one({"email": DEMO_USER["email"]})
    if existing_user:
        demo_user_id = str(existing_user["_id"])
    else:
        u = DEMO_USER.copy()
        u["hashed_password"] = pwd_ctx.hash(u.pop("password"))
        u["is_verified"] = True
        u["portfolio_count"] = 0
        u["created_at"] = datetime.utcnow()
        u["updated_at"] = datetime.utcnow()
        r = await db.users.insert_one(u)
        demo_user_id = str(r.inserted_id)
    print("  ✅  Demo user (dayakar@talentverse.com / password123)")

    # ── Jobs ─────────────────────────────────────────────────────────────────
    if await db.jobs.count_documents({}) == 0:
        for j in JOBS_TEMPLATE:
            slug = j.pop("company_slug")
            j["company_id"] = slug_to_id.get(slug, "")
            j["posted_by"] = demo_user_id
            j["applicants"] = []
            j["is_active"] = True
            j["description"] = ""
            j["requirements"] = []
            j["created_at"] = datetime.utcnow()
        await db.jobs.insert_many(JOBS_TEMPLATE)
    print(f"  ✅  {len(JOBS_TEMPLATE)} jobs")

    # ── Collaborations ────────────────────────────────────────────────────────
    if await db.collaborations.count_documents({}) == 0:
        for c in COLLABS_TEMPLATE:
            c["creator_id"] = demo_user_id
            c["interested_users"] = []
            c["is_open"] = True
            c["created_at"] = datetime.utcnow()
        await db.collaborations.insert_many(COLLABS_TEMPLATE)
    print(f"  ✅  {len(COLLABS_TEMPLATE)} collaborations")

    # ── Indexes ────────────────────────────────────────────────────────────────
    await db.users.create_index("email", unique=True)
    await db.jobs.create_index([("title", "text"), ("company", "text")])
    await db.collaborations.create_index([("title", "text"), ("description", "text")])
    await db.portfolio.create_index("user_id")
    print("  ✅  Indexes created")

    client.close()
    print("\n🎬  Seed complete! Login: dayakar@talentverse.com / password123")


if __name__ == "__main__":
    asyncio.run(seed())
