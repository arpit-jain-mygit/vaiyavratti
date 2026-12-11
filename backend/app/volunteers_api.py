"""People who join the seva as volunteers. Each signed-in person has at most one registration.

Registrations hold phone numbers, so only the person and the platform admin can read them.

Storage: the single DynamoDB table (see db.py).
  PK = "VOLUNTEER", SK = "<email>"   (one partition, so the admin list is one query)
"""
from datetime import datetime, timezone
from typing import Literal

from boto3.dynamodb.conditions import Key
from botocore.exceptions import ClientError
from fastapi import APIRouter, Header
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr, Field

from app import activity
from app.db import get_table, query_all
from app.otp import normalise_email
from app.roles import PLATFORM_ADMIN, get_role
from app.session import create_session, email_from_header

router = APIRouter(prefix="/volunteers", tags=["volunteers"])


# People who joined before the country was asked are all in India
DEFAULT_COUNTRY = "भारत"


class VolunteerIn(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    city: str = Field(min_length=1, max_length=100)
    country: str = Field(default=DEFAULT_COUNTRY, min_length=1, max_length=100)
    mobile: str = Field(pattern=r"^\+?[0-9]{10,15}$")
    # The app asks for it. Empty from older apps, and then a saved gender is kept.
    gender: Literal["male", "female", ""] = ""


def _public(item: dict) -> dict:
    return {
        "name": item["name"], "city": item["city"], "country": item.get("country", DEFAULT_COUNTRY), "mobile": item["mobile"],
        # People who joined before gender was asked have none
        "gender": item.get("gender", ""),
    }


def _key(email: str) -> dict:
    return {"PK": "VOLUNTEER", "SK": email}


def _not_signed_in() -> JSONResponse:
    return JSONResponse(status_code=401, content={"detail": "Not signed in."})


def delete_registration(email: str) -> None:
    get_table().delete_item(Key=_key(email))


@router.get("/me")
def my_registration(authorization: str | None = Header(default=None)):
    email = email_from_header(authorization)
    if not email:
        return _not_signed_in()
    item = get_table().get_item(Key=_key(email)).get("Item")
    return {"registration": _public(item) if item else None}


@router.put("/me")
def save_registration(body: VolunteerIn, authorization: str | None = Header(default=None)):
    # The email comes from the session, so nobody can register or change someone else
    email = email_from_header(authorization)
    if not email:
        return _not_signed_in()
    now = datetime.now(timezone.utc).isoformat()
    # joined_at keeps the first date when the person changes their details later
    update = "SET #n = :n, city = :c, country = :k, mobile = :m, updated_at = :t, joined_at = if_not_exists(joined_at, :t)"
    values = {":n": body.name, ":c": body.city, ":k": body.country, ":m": body.mobile, ":t": now}
    if body.gender:
        update += ", gender = :g"
        values[":g"] = body.gender
    saved = get_table().update_item(
        Key=_key(email), UpdateExpression=update, ExpressionAttributeNames={"#n": "name"},
        ExpressionAttributeValues=values, ReturnValues="ALL_NEW",
    )["Attributes"]
    # joined_at is only set now on the first save, so this is someone joining
    if saved["joined_at"] == now:
        activity.record("person.joined", activity.PEOPLE, email, person=email, name=body.name, city=body.city)
    return {"registration": _public(saved)}


class SignupIn(VolunteerIn):
    email: EmailStr


def _email_is_known(email: str) -> bool:
    """True when this email already has an account: a registration, a role, or a login."""
    table = get_table()
    if table.get_item(Key=_key(email)).get("Item"):
        return True
    # Roles and the list of a person's logins are both kept under USER#<email>
    found = table.query(
        KeyConditionExpression=Key("PK").eq(f"USER#{email}"), Limit=1, ProjectionExpression="PK",
    )
    return bool(found.get("Items"))


@router.post("/signup", status_code=201)
def sign_up(body: SignupIn):
    """Join without an email code, for now. Only for a new email: someone who already has an account
    logs in with a code, so nobody can enter another person's account by typing their email."""
    email = normalise_email(body.email)
    if _email_is_known(email):
        return JSONResponse(status_code=409, content={"detail": "This email has already joined. Log in instead."})
    now = datetime.now(timezone.utc).isoformat()
    details = {"name": body.name, "city": body.city, "country": body.country, "mobile": body.mobile, "gender": body.gender}
    try:
        get_table().put_item(
            Item={**_key(email), **{k: v for k, v in details.items() if v}, "joined_at": now, "updated_at": now},
            # Two sign-ups for the same email at once: only the first one counts
            ConditionExpression="attribute_not_exists(PK)",
        )
    except ClientError as exc:
        if exc.response["Error"]["Code"] != "ConditionalCheckFailedException":
            raise
        return JSONResponse(status_code=409, content={"detail": "This email has already joined. Log in instead."})
    activity.record("person.joined", activity.PEOPLE, email, person=email, name=body.name, city=body.city)
    return {"token": create_session(email), "registration": details}


@router.get("")
def list_volunteers(authorization: str | None = Header(default=None)):
    """Everyone who joined, newest first. Platform admin only."""
    email = email_from_header(authorization)
    if not email:
        return _not_signed_in()
    if get_role(email) != PLATFORM_ADMIN:
        return JSONResponse(status_code=403, content={"detail": "Not allowed for this role."})
    # The items sort by email, so all are read and then sorted by date. Fine for some thousands of people.
    items = query_all(KeyConditionExpression="PK = :pk", ExpressionAttributeValues={":pk": "VOLUNTEER"})
    people = [
        # One read per person for the role: fine for some thousands of people
        {"email": i["SK"], **_public(i), "joined_at": i["joined_at"], "role": get_role(i["SK"])}
        for i in items
    ]
    return {"items": sorted(people, key=lambda p: p["joined_at"], reverse=True)}
