"""People who join the seva as volunteers. Each signed-in person has at most one registration.

Registrations hold phone numbers, so only the person and the platform admin can read them.

Storage: the single DynamoDB table (see db.py).
  PK = "VOLUNTEER", SK = "<email>"   (one partition, so the admin list is one query)
"""
from datetime import datetime, timezone

from fastapi import APIRouter, Header
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from app.db import get_table
from app.roles import PLATFORM_ADMIN, get_role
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
    get_table().update_item(
        Key=_key(email),
        # joined_at keeps the first date when the person changes their details later
        UpdateExpression="SET #n = :n, city = :c, mobile = :m, updated_at = :t, joined_at = if_not_exists(joined_at, :t)",
        ExpressionAttributeNames={"#n": "name"},
        ExpressionAttributeValues={":n": body.name, ":c": body.city, ":m": body.mobile, ":t": now},
    )
    return {"registration": body.model_dump()}


@router.get("")
def list_volunteers(authorization: str | None = Header(default=None)):
    """Everyone who joined, newest first. Platform admin only."""
    email = email_from_header(authorization)
    if not email:
        return _not_signed_in()
    if get_role(email) != PLATFORM_ADMIN:
        return JSONResponse(status_code=403, content={"detail": "Not allowed for this role."})
    # The items sort by email, so all are read and then sorted by date. Fine for some thousands of people.
    items: list[dict] = []
    args: dict = {}
    while True:
        result = get_table().query(
            KeyConditionExpression="PK = :pk", ExpressionAttributeValues={":pk": "VOLUNTEER"}, **args
        )
        items += result.get("Items", [])
        if not result.get("LastEvaluatedKey"):
            break
        args = {"ExclusiveStartKey": result["LastEvaluatedKey"]}
    people = [
        {"email": i["SK"], "name": i["name"], "city": i["city"], "mobile": i["mobile"], "joined_at": i["joined_at"]}
        for i in items
    ]
    return {"items": sorted(people, key=lambda p: p["joined_at"], reverse=True)}
