"""The admin area: counts, the activity timeline, and giving or removing roles.

Every admin role sees only its own areas (see activity.AREAS_FOR_ROLE):
the platform admin sees everything, the Aushadhi admin sees requests.
Only the platform admin gives or removes roles.
"""
import base64
import binascii
import json
from collections import Counter
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Header, Query
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr

from app import activity
from app.db import query_all
from app.otp import normalise_email
from app.roles import PLATFORM_ADMIN, ROLES, get_role, is_fixed_admin, remove_role, set_role
from app.session import email_from_header

router = APIRouter(prefix="/admin", tags=["admin"])

PAGE_SIZE = 20
MAX_PAGE_SIZE = 50


def _admin(authorization: str | None) -> tuple[str | None, str | None, JSONResponse | None]:
    """(email, role) of a signed-in admin, or the answer to give anyone else."""
    email = email_from_header(authorization)
    if not email:
        return None, None, JSONResponse(status_code=401, content={"detail": "Not signed in."})
    role = get_role(email)
    if role not in activity.ADMIN_ROLES:
        return None, None, JSONResponse(status_code=403, content={"detail": "Not allowed for this role."})
    return email, role, None


def _all(partition: str) -> list[dict]:
    return query_all(KeyConditionExpression="PK = :pk", ExpressionAttributeValues={":pk": partition})


def _weeks(times: list[str], now: datetime) -> dict:
    """How many fall in the last 7 days, and in the 7 days before that."""
    week, two_weeks = (now - timedelta(days=7)).isoformat(), (now - timedelta(days=14)).isoformat()
    return {
        "thisWeek": sum(1 for t in times if t >= week),
        "lastWeek": sum(1 for t in times if two_weeks <= t < week),
    }


@router.get("/overview")
def overview(authorization: str | None = Header(default=None)):
    """Counts for the admin home. Reads whole partitions: fine for some thousands of items."""
    _, role, refused = _admin(authorization)
    if refused:
        return refused
    areas = activity.AREAS_FOR_ROLE[role]
    now = datetime.now(timezone.utc)
    counts: dict = {}
    if activity.PEOPLE in areas:
        people = _all("VOLUNTEER")
        counts["people"] = {"total": len(people), **_weeks([p.get("joined_at", "") for p in people], now)}
    if activity.REQUESTS in areas:
        requests = _all("REQUEST")
        counts["requests"] = {
            "total": len(requests),
            # Requests saved before statuses existed count as "review", as everywhere else
            "byStatus": dict(Counter(r.get("status", "review") for r in requests)),
            **_weeks([r.get("created_at", "") for r in requests], now),
        }
    if activity.SUGGESTIONS in areas:
        suggestions = _all("SUGGESTION")
        counts["suggestions"] = {
            "total": len(suggestions),
            "byStatus": dict(Counter(s.get("status", "new") for s in suggestions)),
            **_weeks([s.get("sent_at", "") for s in suggestions], now),
        }
    return {"role": role, "areas": list(areas), "counts": counts}


def _encode_cursor(key: dict) -> str:
    return base64.urlsafe_b64encode(json.dumps(key, separators=(",", ":")).encode()).decode().rstrip("=")


def _decode_cursor(cursor: str) -> dict | None:
    try:
        key = json.loads(base64.urlsafe_b64decode((cursor + "=" * (-len(cursor) % 4)).encode()))
    except (binascii.Error, ValueError):
        return None
    valid = (
        isinstance(key, dict) and set(key) == {"PK", "SK"}
        and all(isinstance(v, str) for v in key.values()) and key["PK"] == activity.PARTITION
    )
    return key if valid else None


@router.get("/activity")
def timeline(
    cursor: str | None = None,
    limit: int = Query(PAGE_SIZE, ge=1, le=MAX_PAGE_SIZE),
    authorization: str | None = Header(default=None),
):
    """Newest first, only the areas this admin's role covers."""
    _, role, refused = _admin(authorization)
    if refused:
        return refused
    start = None
    if cursor:
        start = _decode_cursor(cursor)
        if start is None:
            return JSONResponse(status_code=400, content={"detail": "Bad cursor"})
    items, last = activity.page(activity.AREAS_FOR_ROLE[role], start, limit)
    return {"items": [activity.to_public(i) for i in items], "nextCursor": _encode_cursor(last) if last else None}


class RoleIn(BaseModel):
    email: EmailStr
    # None takes the role away
    role: str | None


@router.put("/roles")
def change_role(body: RoleIn, authorization: str | None = Header(default=None)):
    """Platform admin only. Give someone a role, or take it away."""
    email, role, refused = _admin(authorization)
    if refused:
        return refused
    if role != PLATFORM_ADMIN:
        return JSONResponse(status_code=403, content={"detail": "Only the platform admin can change roles."})
    if body.role is not None and body.role not in ROLES:
        return JSONResponse(status_code=422, content={"detail": f"Unknown role. Use one of: {', '.join(ROLES)}"})
    person = normalise_email(body.email)
    if person == email:
        # So the last platform admin cannot lock everyone out by mistake
        return JSONResponse(status_code=409, content={"detail": "You cannot change your own role."})
    if is_fixed_admin(person):
        return JSONResponse(status_code=409, content={"detail": "This person is an admin through the deployment settings (ADMIN_EMAILS)."})
    before = get_role(person)
    if body.role is None:
        remove_role(person)
    else:
        set_role(person, body.role)
    if before != body.role:
        activity.record("role.changed", activity.ROLES_AREA, email, person=person, before=before, role=body.role)
    return {"email": person, "role": body.role}
