

import os
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from jose import jwt

from backend.app.auth.otp import generate_otp, verify_otp
from backend.app.auth.email_service import send_otp_email


router = APIRouter(
    prefix="/api/v1/auth",
    tags=["Authentication"]
)

ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "").strip().lower()
JWT_SECRET = os.getenv("JWT_SECRET", "")
JWT_ALGORITHM = "HS256"


class OTPRequest(BaseModel):
    email: EmailStr


class OTPVerify(BaseModel):
    email: EmailStr
    otp: str


# STEP 1: REQUEST OTP
@router.post("/request-otp")
def request_otp(payload: OTPRequest):

    email = str(payload.email).strip().lower()

    if not ADMIN_EMAIL or not JWT_SECRET:
        raise HTTPException(
            status_code=503,
            detail="Authentication is not configured."
        )

    if email != ADMIN_EMAIL:
        raise HTTPException(
            status_code=403,
            detail="This account is not authorized."
        )

    otp = generate_otp(email)

    try:
        send_otp_email(email, otp)

    except Exception as exc:
        # Temporary debugging information for local development
        print(
            "OTP EMAIL ERROR:",
            type(exc).__name__,
            str(exc)
        )

        raise HTTPException(
            status_code=503,
            detail="Unable to send OTP email."
        )

    return {
        "message": "OTP sent successfully.",
        "expires_in_seconds": 300
    }


# STEP 2: VERIFY OTP AND GENERATE JWT
@router.post("/verify-otp")
def verify_login_otp(payload: OTPVerify):

    email = str(payload.email).strip().lower()

    if not ADMIN_EMAIL or not JWT_SECRET:
        raise HTTPException(
            status_code=503,
            detail="Authentication is not configured."
        )

    if email != ADMIN_EMAIL:
        raise HTTPException(
            status_code=403,
            detail="This account is not authorized."
        )

    if not verify_otp(email, payload.otp):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired OTP."
        )

    token = jwt.encode(
        {
            "sub": email,
            "role": "admin",
            "exp": datetime.now(timezone.utc)
            + timedelta(hours=1)
        },
        JWT_SECRET,
        algorithm=JWT_ALGORITHM
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_in_seconds": 3600
    }
