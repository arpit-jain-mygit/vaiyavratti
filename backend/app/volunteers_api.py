"""People who join the seva as volunteers. Each signed-in person has at most one registration.

Storage: the single DynamoDB table (see db.py).
  PK = "VOLUNTEER", SK = "<email>"   (one partition, so an admin list can be added later)
"""
from datetime import datetime, timezone

from fastapi import APIRouter, Header
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from app.db import get_table
from app.session import email_from_header

router = APIRouter(prefix="/volunteers", tags=["volunteers"])


class VolunteerIn(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    city: str = Field(min_length=1, max_length=100)
    mobile: str = Field(pattern=r"^\+?[0-9]{10,15}$")


def _key(email: str) -> dict:
    return {"PK": "VOLUNTEER", "SK": email}


def _not_signed_in() -> JSONResponse:
    return JSONResponse(status_code=401, content={"detail": "Not signed in."})


@router.get("/me")
def my_registration(authorization: str | None = Header(default=None)):
    email = email_from_header(authorization)
    if not email:
        return _not_signed_in()
    item = get_table().get_item(Key=_key(email)).get("Item")
    return {"registration": {k: item[k] for k in ("name", "city", "mobile")} if item else None}


@router.put("/me")
def save_registration(body: VolunteerIn, authorization: str | None = Header(default=None)):
    # The email comes from the session, so nobody can register or change someone else
    email = email_from_header(authorization)
    if not email:
        return _not_signed_in()
    now = datetime.now(timezone.utc).isoformat()
    get_table().put_item(Item={**_key(email), **body.model_dump(), "updated_at": now})
    return {"registration": body.model_dump()}
