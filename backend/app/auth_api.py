"""Login by email code. Two steps: ask for a code, then send it back."""
from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr, Field

from app.mailer import Mailer, get_mailer
from app.otp import OtpError, request_code, verify_code

router = APIRouter(prefix="/auth/otp", tags=["auth"])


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
    return {"verified": True}
