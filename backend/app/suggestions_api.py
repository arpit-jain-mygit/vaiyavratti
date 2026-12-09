"""Suggestions from anyone using the app, logged in or not. The name and mobile number are optional.

Only the platform admin can read them, since they may hold phone numbers.

Storage: the single DynamoDB table (see db.py).
  PK = "SUGGESTION", SK = "<ISO time>#<random>"   (one partition, newest last, so the list is one query)
"""
import secrets
from datetime import datetime, timezone

from boto3.dynamodb.conditions import Key
from fastapi import APIRouter, Header
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, field_validator

from app.db import get_table, query_all
from app.roles import PLATFORM_ADMIN, get_role
from app.session import email_from_header

router = APIRouter(prefix="/suggestions", tags=["suggestions"])


class SuggestionIn(BaseModel):
    text: str = Field(min_length=1, max_length=2000)
    name: str = Field(default="", max_length=200)
    mobile: str = Field(default="", max_length=16)

    @field_validator("text", "name", "mobile")
    @classmethod
    def _trim(cls, value: str) -> str:
        return value.strip()

    @field_validator("text")
    @classmethod
    def _not_blank(cls, value: str) -> str:
        if not value:
            raise ValueError("The suggestion is empty.")
        return value

    @field_validator("mobile")
    @classmethod
    def _a_number_or_nothing(cls, value: str) -> str:
        digits = value[1:] if value.startswith("+") else value
        if value and not (digits.isdigit() and 10 <= len(digits) <= 15):
            raise ValueError("Not a mobile number.")
        return value


@router.post("", status_code=201)
def send_suggestion(body: SuggestionIn, authorization: str | None = Header(default=None)):
    # A logged-in person's email is kept too, so the admin can reply even without a number
    email = email_from_header(authorization)
    now = datetime.now(timezone.utc).isoformat()
    item = {"PK": "SUGGESTION", "SK": f"{now}#{secrets.token_hex(4)}", "text": body.text, "sent_at": now}
    for key, value in (("name", body.name), ("mobile", body.mobile), ("email", email)):
        if value:
            item[key] = value
    get_table().put_item(Item=item)
    return {"saved": True}


@router.get("")
def all_suggestions(authorization: str | None = Header(default=None)):
    """Platform admin only. Newest first."""
    email = email_from_header(authorization)
    if not email:
        return JSONResponse(status_code=401, content={"detail": "Not signed in."})
    if get_role(email) != PLATFORM_ADMIN:
        return JSONResponse(status_code=403, content={"detail": "Only the platform admin can see suggestions."})
    items = query_all(KeyConditionExpression=Key("PK").eq("SUGGESTION"), ScanIndexForward=False)
    fields = ("text", "name", "mobile", "email", "sent_at")
    return {"suggestions": [{f: item.get(f, "") for f in fields} for item in items]}
