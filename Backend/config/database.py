"""
Async MongoDB Atlas connection via Motor.
Includes connection pooling, indexing, and error handling.
"""
import logging
from typing import Optional

import certifi
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

try:
    import mongomock
except ImportError:  # pragma: no cover
    mongomock = None

from config.settings import settings

logger = logging.getLogger(__name__)

_client: Optional[AsyncIOMotorClient] = None
_db: Optional[AsyncIOMotorDatabase] = None


class FakeAsyncCursor:
    def __init__(self, cursor):
        self._cursor = cursor

    def __aiter__(self):
        return self

    async def __anext__(self):
        try:
            return next(self._cursor)
        except StopIteration:
            raise StopAsyncIteration

    def skip(self, amount):
        self._cursor = self._cursor.skip(amount)
        return self

    def limit(self, amount):
        self._cursor = self._cursor.limit(amount)
        return self

    def sort(self, *args, **kwargs):
        self._cursor = self._cursor.sort(*args, **kwargs)
        return self

    async def to_list(self, length):
        return list(self._cursor)[:length]


class FakeMotorCollection:
    def __init__(self, collection):
        self._collection = collection

    async def find_one(self, *args, **kwargs):
        return self._collection.find_one(*args, **kwargs)

    async def insert_one(self, *args, **kwargs):
        return self._collection.insert_one(*args, **kwargs)

    async def insert_many(self, *args, **kwargs):
        return self._collection.insert_many(*args, **kwargs)

    async def update_one(self, *args, **kwargs):
        return self._collection.update_one(*args, **kwargs)

    async def delete_one(self, *args, **kwargs):
        return self._collection.delete_one(*args, **kwargs)

    async def count_documents(self, *args, **kwargs):
        return self._collection.count_documents(*args, **kwargs)

    async def create_index(self, *args, **kwargs):
        return self._collection.create_index(*args, **kwargs)

    async def delete_many(self, *args, **kwargs):
        return self._collection.delete_many(*args, **kwargs)

    def find(self, *args, **kwargs):
        cursor = self._collection.find(*args, **kwargs)
        return FakeAsyncCursor(cursor)

    def aggregate(self, *args, **kwargs):
        cursor = self._collection.aggregate(*args, **kwargs)
        return FakeAsyncCursor(cursor)


class FakeMotorDatabase:
    def __init__(self, db):
        self._db = db

    def __getattr__(self, name):
        return FakeMotorCollection(self._db[name])

    def __getitem__(self, name):
        return FakeMotorCollection(self._db[name])


async def connect_db() -> None:
    """
    Connect to MongoDB Atlas and initialize database.
    Creates necessary indexes for optimal query performance.
    """
    global _client, _db

    if settings.MONGODB_URI:
        try:
            logger.info("Connecting to MongoDB Atlas...")
            _client = AsyncIOMotorClient(
                settings.MONGODB_URI,
                tlsCAFile=certifi.where(),
                serverSelectionTimeoutMS=5000,
                connectTimeoutMS=10000,
            )

            # Test connection
            await _client.server_info()

            _db = _client[settings.DB_NAME]

            # Create indexes for optimal performance
            await _create_indexes()

            logger.info(f"✅ Connected to MongoDB database: {settings.DB_NAME}")
            return
        except Exception as e:
            logger.error(f"❌ Failed to connect to MongoDB: {str(e)}")
            raise

    if mongomock is None:
        raise RuntimeError(
            "MONGODB_URI is not set and mongomock is not installed. "
            "Install mongomock or set MONGODB_URI in .env."
        )

    logger.warning(
        "MONGODB_URI is not set. Using in-memory mongomock database for local development."
    )
    _client = mongomock.MongoClient()
    _db = FakeMotorDatabase(_client[settings.DB_NAME])
    await _create_indexes()
    logger.info(f"✅ In-memory MongoDB fallback initialized: {settings.DB_NAME}")


async def _create_indexes() -> None:
    """Create database indexes for optimal query performance."""
    try:
        # Users collection
        await _db.users.create_index("email", unique=True)
        await _db.users.create_index("created_at")

        # Jobs collection
        await _db.jobs.create_index([("title", "text"), ("company", "text")])
        await _db.jobs.create_index("posted_by")
        await _db.jobs.create_index("is_active")

        # Collaborations collection
        await _db.collaborations.create_index(
            [("title", "text"), ("description", "text")]
        )
        await _db.collaborations.create_index("creator_id")
        await _db.collaborations.create_index("is_open")

        # Portfolio collection
        await _db.portfolio.create_index("user_id")
        await _db.portfolio.create_index("verification_status")
        await _db.portfolio.create_index("created_at")

        logger.info("✅ Database indexes created successfully")

    except Exception as e:
        logger.warning(f"⚠️  Index creation warning: {str(e)}")


async def close_db() -> None:
    """Close MongoDB connection gracefully."""
    global _client
    if _client:
        _client.close()
        logger.info("✅ MongoDB connection closed")


def get_db() -> AsyncIOMotorDatabase:
    """Get the database instance for dependency injection."""
    if _db is None:
        raise RuntimeError(
            "Database not initialized. Call connect_db() first."
        )
    return _db

