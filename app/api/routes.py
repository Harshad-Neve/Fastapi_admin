from fastapi import APIRouter, HTTPException
from sqlalchemy.future import select

from app.core.db import AsyncSessionLocal
from app.models.admin_user import AdminUser
from app.core.security import verify_password, create_token

import requests

router = APIRouter()
import os



DJANGO_BASE_URL = os.getenv("DJANGO_BASE_URL")
INTERNAL_API_TOKEN = os.getenv("INTERNAL_API_TOKEN")

# ✅ LOGIN (DB-based now)
@router.post("/login")
async def login(payload: dict):
    email = payload.get("email")
    password = payload.get("password")

    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(AdminUser).where(AdminUser.email == email)
        )
        user = result.scalar_one_or_none()

        if not user:
            raise HTTPException(status_code=401, detail="Invalid email")

        if not verify_password(password, user.password):
            raise HTTPException(status_code=401, detail="Invalid password")

        if not user.is_active:
            raise HTTPException(status_code=403, detail="User inactive")

        token = create_token({
            "user_id": str(user.id),
            "role": user.role
        })

        return {
            "access_token": token,
            "role": user.role
        }


@router.post("/create-user")
async def create_user(payload: dict):
        try:
            response = requests.post(
                f"{DJANGO_BASE_URL}/api/v1/users/create-user/",
                json=payload,
                headers={
                    "X-INTERNAL-TOKEN": INTERNAL_API_TOKEN,
                    "Content-Type": "application/json"
                },
                timeout=10,
                verify=False  # ⚠️ only for local dev
            )

            # 🔍 Debug logs (very important)
            print("STATUS:", response.status_code)
            print("RESPONSE:", response.text)

            # ✅ Safe JSON handling
            try:
                data = response.json()
            except Exception:
                raise HTTPException(
                    status_code=500,
                    detail=f"Invalid response from Django: {response.text}"
                )

            # ✅ Forward proper status
            if response.status_code >= 400:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=data
                )

            return data

        except requests.exceptions.RequestException as e:
            raise HTTPException(
                status_code=500,
                detail=f"Connection error: {str(e)}"
            )

@router.post("/create-admin")
async def create_admin(payload: dict):

    from app.models.admin_user import AdminUser
    from app.core.db import AsyncSessionLocal
    from app.core.security import hash_password
    from sqlalchemy.future import select

    async with AsyncSessionLocal() as session:

        # check existing
        result = await session.execute(
            select(AdminUser).where(AdminUser.email == payload["email"])
        )
        existing = result.scalar_one_or_none()

        if existing:
            return {"error": "Admin already exists"}

        new_admin = AdminUser(
            email=payload["email"],
            password=hash_password(payload["password"]),
            role=payload["role"],
            is_active=payload.get("is_active", True),
            is_superadmin=payload["role"] == "SUPERADMIN"
        )

        session.add(new_admin)
        await session.commit()

        return {"message": "Admin created"}