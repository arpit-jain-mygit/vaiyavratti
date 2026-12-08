"""Login by email code. Two steps: ask for a code, then send it back."""
from fastapi import APIRouter, Depends, Header
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr, Field

from app.mailer import Mailer, get_mailer
from app.otp import OtpError, normalise_email, request_code, verify_code
from app.roles import get_role
from app.session import create_session, email_for_token, end_session

router = APIRouter(prefix="/auth/otp", tags=["auth"])
# Sign-in session routes live under /auth (not /auth/otp)
session_router = APIRouter(prefix="/auth", tags=["auth"])


class EmailIn(BaseModel):
    email: EmailStr


class VerifyIn(BaseModel):
    email: EmailStr
    code: str = Field(min_length=6, max_length=6, pattern=r"^\d{6}$")


def _error(exc: OtpError) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})


@router.post("/request", status_code=202)
def ask_for_code(body: EmailIn, mailer: Mailer = Depends(get_mailer)):
    try:
        request_code(body.email, mailer)
    except OtpError as exc:
        return _error(exc)
    # Same answer whether or not the email is known, so the API does not reveal accounts
    return {"sent": True}


@router.post("/verify")
def check_code(body: VerifyIn):
    try:
        verify_code(body.email, body.code)
    except OtpError as exc:
        return _error(exc)
    # The browser keeps this token and sends it back as "Authorization: Bearer <token>"
    token = create_session(normalise_email(body.email))
    return {"verified": True, "token": token}


def _token_from(authorization: str | None) -> str:
    prefix = "Bearer "
    if not authorization or not authorization.startswith(prefix):
        return ""
    return authorization[len(prefix):].strip()


@session_router.get("/session")
def who_is_signed_in(authorization: str | None = Header(default=None)):
    email = email_for_token(_token_from(authorization))
    if not email:
        return JSONResponse(status_code=401, content={"detail": "Not signed in."})
    return {"email": email, "role": get_role(email)}


@session_router.post("/logout")
def sign_out(authorization: str | None = Header(default=None)):
    end_session(_token_from(authorization))
    return {"signed_out": True}
