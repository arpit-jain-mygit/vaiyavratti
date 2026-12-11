"""Suggestions from anyone using the app, logged in or not. The name and mobile number are optional.

Only the platform admin can read them, since they may hold phone numbers. The admin moves each one
through a status and can add comments, which only admins see.

Storage: the single DynamoDB table (see db.py).
  PK = "SUGGESTION", SK = "<ISO time>#<random>"   (one partition, newest last, so the list is one query)
  status: new, in_progress, done or closed. Suggestions saved before statuses existed count as new.
  comments: a list of {by, text, at}, oldest first.
The id the API gives out is the sort key in base64, so a suggestion is found without a search.
"""
import base64
import binascii
import secrets
from typing import Literal
from datetime import datetime, timezone

from boto3.dynamodb.conditions import Key
from fastapi import APIRouter, Header
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, field_validator

from app import activity
from app.db import get_table, query_all
from app.roles import PLATFORM_ADMIN, get_role
from app.session import email_from_header

router = APIRouter(prefix="/suggestions", tags=["suggestions"])

PARTITION = "SUGGESTION"
DEFAULT_STATUS = "new"
Status = Literal["new", "in_progress", "done", "closed"]
MAX_COMMENTS = 100


def _id_of(sort_key: str) -> str:
    return base64.urlsafe_b64encode(sort_key.encode()).decode().rstrip("=")


def _key_of(suggestion_id: str) -> dict | None:
    try:
        sort_key = base64.urlsafe_b64decode((suggestion_id + "=" * (-len(suggestion_id) % 4)).encode()).decode()
    except (binascii.Error, UnicodeDecodeError, ValueError):
        return None
    # Every sort key is "<time>#<random>"; anything else cannot be one
    if "#" not in sort_key:
        return None
    return {"PK": PARTITION, "SK": sort_key}


def _public(item: dict) -> dict:
    fields = ("text", "name", "mobile", "email", "sent_at")
    return {
        "id": _id_of(item["SK"]),
        **{f: item.get(f, "") for f in fields},
        "status": item.get("status", DEFAULT_STATUS),
        "comments": [{"by": c["by"], "text": c["text"], "at": c["at"]} for c in item.get("comments", [])],
    }


def _platform_admin(authorization: str | None) -> tuple[str | None, JSONResponse | None]:
    """The admin's email, or the answer to give when the caller is not the platform admin."""
    email = email_from_header(authorization)
    if not email:
        return None, JSONResponse(status_code=401, content={"detail": "Not signed in."})
    if get_role(email) != PLATFORM_ADMIN:
        return None, JSONResponse(status_code=403, content={"detail": "Only the platform admin can see suggestions."})
    return email, None


def _update(suggestion_id: str, **kwargs) -> dict | None:
    """Change an existing suggestion. None when there is no such suggestion."""
    key = _key_of(suggestion_id)
    if key is None:
        return None
    table = get_table()
    try:
        return table.update_item(Key=key, ConditionExpression="attribute_exists(PK)", ReturnValues="ALL_NEW", **kwargs)["Attributes"]
    except table.meta.client.exceptions.ConditionalCheckFailedException:
        return None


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
    item = {"PK": PARTITION, "SK": f"{now}#{secrets.token_hex(4)}", "text": body.text, "sent_at": now, "status": DEFAULT_STATUS}
    for key, value in (("name", body.name), ("mobile", body.mobile), ("email", email)):
        if value:
            item[key] = value
    get_table().put_item(Item=item)
    activity.record("suggestion.created", activity.SUGGESTIONS, email, suggestion=_id_of(item["SK"]), name=body.name, text=body.text)
    return {"saved": True}


@router.get("")
def all_suggestions(authorization: str | None = Header(default=None)):
    """Platform admin only. Newest first."""
    _, refused = _platform_admin(authorization)
    if refused:
        return refused
    items = query_all(KeyConditionExpression=Key("PK").eq(PARTITION), ScanIndexForward=False)
    return {"suggestions": [_public(item) for item in items]}


class StatusIn(BaseModel):
    status: Status


@router.patch("/{suggestion_id}/status")
def set_status(suggestion_id: str, body: StatusIn, authorization: str | None = Header(default=None)):
    email, refused = _platform_admin(authorization)
    if refused:
        return refused
    saved = _update(
        suggestion_id,
        UpdateExpression="SET #s = :s",
        ExpressionAttributeNames={"#s": "status"},
        ExpressionAttributeValues={":s": body.status},
    )
    if saved is None:
        return JSONResponse(status_code=404, content={"detail": "Suggestion not found."})
    activity.record("suggestion.status", activity.SUGGESTIONS, email, suggestion=suggestion_id, status=body.status, text=saved["text"])
    return _public(saved)


class CommentIn(BaseModel):
    text: str = Field(min_length=1, max_length=1000)

    @field_validator("text")
    @classmethod
    def _trimmed_not_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("The comment is empty.")
        return value


@router.post("/{suggestion_id}/comments", status_code=201)
def add_comment(suggestion_id: str, body: CommentIn, authorization: str | None = Header(default=None)):
    email, refused = _platform_admin(authorization)
    if refused:
        return refused
    comment = {"by": email, "text": body.text, "at": datetime.now(timezone.utc).isoformat()}
    key = _key_of(suggestion_id)
    current = get_table().get_item(Key=key).get("Item") if key else None
    if current is None:
        return JSONResponse(status_code=404, content={"detail": "Suggestion not found."})
    if len(current.get("comments", [])) >= MAX_COMMENTS:
        return JSONResponse(status_code=409, content={"detail": "Too many comments on this suggestion."})
    saved = _update(
        suggestion_id,
        UpdateExpression="SET comments = list_append(if_not_exists(comments, :none), :c)",
        ExpressionAttributeValues={":c": [comment], ":none": []},
    )
    if saved is None:
        return JSONResponse(status_code=404, content={"detail": "Suggestion not found."})
    activity.record("suggestion.comment", activity.SUGGESTIONS, email, suggestion=suggestion_id, comment=body.text, text=saved["text"])
    return _public(saved)
