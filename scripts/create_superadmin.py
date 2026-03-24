import asyncio
from app.core.db import AsyncSessionLocal
from app.models.admin_user import AdminUser
from app.core.security import hash_password
from app.core.config import ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_ROLE
from sqlalchemy.future import select


async def create_admin():
    async with AsyncSessionLocal() as session:

        result = await session.execute(
            select(AdminUser).where(AdminUser.email == ADMIN_EMAIL)
        )
        existing = result.scalar_one_or_none()

        if existing:
            print("⚠️ Admin already exists")
            return

        admin = AdminUser(
            email="ll0044@lexlegis.ai",
            password=hash_password("Test@123"),
            role="SUPERADMIN"
        )

        session.add(admin)
        await session.commit()

        print("✅ Super Admin Created")


if __name__ == "__main__":
    asyncio.run(create_admin())