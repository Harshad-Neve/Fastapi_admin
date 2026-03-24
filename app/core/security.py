from jose import jwt
from datetime import datetime, timedelta
from app.core.config import SECRET_KEY, ALGORITHM

# 🔥 ADD THIS
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ✅ Password Hashing
def hash_password(password: str):
    return pwd_context.hash(password)


# ✅ Password Verification
def verify_password(plain_password: str, hashed_password: str):
    return pwd_context.verify(plain_password, hashed_password)


# ✅ JWT Token
def create_token(data: dict):
    to_encode = data.copy()
    to_encode.update({"exp": datetime.utcnow() + timedelta(hours=10)})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)