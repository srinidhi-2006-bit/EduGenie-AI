import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.auth import hash_password
from app.config import settings


async def init_db():
    client = AsyncIOMotorClient(settings.MONGO_URI)
    db = client[settings.DB_NAME]

    await db.users.create_index("email", unique=True)
    await db.chat_messages.create_index([("user_id", 1), ("created_at", -1)])
    await db.pdfs.create_index([("user_id", 1), ("created_at", -1)])
    await db.quizzes.create_index([("user_id", 1), ("created_at", -1)])
    await db.interviews.create_index([("user_id", 1), ("created_at", -1)])
    await db.mindmaps.create_index([("user_id", 1), ("created_at", -1)])
    await db.planners.create_index([("user_id", 1), ("created_at", -1)])
    await db.voice_logs.create_index([("user_id", 1), ("created_at", -1)])

    demo_email = "demo@edugenie.ai"
    existing = await db.users.find_one({"email": demo_email})
    if not existing:
        await db.users.insert_one(
            {
                "name": "Demo Student",
                "email": demo_email,
                "password_hash": hash_password("demo1234"),
            }
        )

    client.close()


if __name__ == "__main__":
    asyncio.run(init_db())