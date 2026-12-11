"""Sadhu-seva requests: save a new request and list them, newest first.

Requests hold names and places. A person sees only the requests they submitted;
the Aushadhi admin and platform admin can also list everyone's.

Storage: the single DynamoDB table (see db.py). Every request is one item:
  PK = "REQUEST"                      (one partition holds all requests)
  SK = "<created_at ISO time>#<id>"   (sorts by time, so the newest is read first)
"""
import base64
import json
from datetime import datetime, timezone

from typing import Literal

from boto3.dynamodb.conditions import Attr
from fastapi import APIRouter, Header, HTTPException, Query
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from app import activity
from app.db import get_table, query_all
from app.roles import AUSHADHI_ADMIN, PLATFORM_ADMIN, get_role
from app.session import email_from_header

router = APIRouter(prefix="/requests", tags=["requests"])

PARTITION = "REQUEST"
PAGE_SIZE = 10   # what the list asks for by default
MAX_PAGE_SIZE = 50

# Where a request is in the aushadhi flow. The Aushadhi admin sets it; "sent" is shown from the start.
# Requests saved before statuses existed have no status, so they count as "review".
DEFAULT_STATUS = "review"
# Set only by the sender, while the request is still at "review"
CANCELLED = "cancelled"
# These roles see every request and may change its status
ROLES_THAT_MANAGE_REQUESTS = (AUSHADHI_ADMIN, PLATFORM_ADMIN)


# The kinds of seva a request can be for. Requests saved before this existed were all for medicine.
Category = Literal["medicine", "ahar_vihar", "shastra", "other"]
DEFAULT_CATEGORY = "medicine"

# Empty, or a phone number: digits with an optional + in front
MOBILE_PATTERN = r"^(\+?[0-9]{10,15})?$"


class RequestIn(BaseModel):
    """What the browser sends. The id is made in the browser, like the prototype does."""
    id: str = Field(min_length=1, max_length=40)
    sadhu: str = Field(min_length=1, max_length=200)
    category: Category = DEFAULT_CATEGORY
    # What is needed: the medicine and quantity, or free text for the other kinds
    med: str = Field(min_length=1, max_length=300)
    place: str = Field(default="", max_length=300)
    name: str = Field(default="", max_length=200)
    mobile: str = Field(default="", pattern=MOBILE_PATTERN)
    sent: str = Field(min_length=1, max_length=60)


def _to_item(req: RequestIn, owner: str) -> dict:
    # Server time decides the sort order, so a wrong clock in the browser cannot reorder the list
    created_at = datetime.now(timezone.utc).isoformat()
    return {
        "PK": PARTITION,
        "SK": f"{created_at}#{req.id}",
        "id": req.id,
        # The signed-in email, from the session and never from the browser. Not in API responses.
        "owner": owner,
        "sadhu": req.sadhu,
        "category": req.category,
        "med": req.med,
        "place": req.place,
        "name": req.name,
        "mobile": req.mobile,
        "sent": req.sent,
        "status": DEFAULT_STATUS,
        "created_at": created_at,
    }


def _to_public(item: dict) -> dict:
    # Hide the key fields from the API response
    public = {k: item[k] for k in ("id", "sadhu", "med", "place", "name", "sent", "created_at")}
    public["status"] = item.get("status", DEFAULT_STATUS)
    public["category"] = item.get("category", DEFAULT_CATEGORY)
    public["mobile"] = item.get("mobile", "")
    return public


@router.post("", status_code=201)
def create_request(body: RequestIn, authorization: str | None = Header(default=None)):
    email = email_from_header(authorization)
    if not email:
        return JSONResponse(status_code=401, content={"detail": "Not signed in."})
    item = _to_item(body, owner=email)
    get_table().put_item(Item=item)
    activity.record("request.created", activity.REQUESTS, email, request=body.id, category=body.category, sadhu=body.sadhu, what=body.med)
    return _to_public(item)


def _encode_cursor(key: dict) -> str:
    # The cursor is DynamoDB's "last item read" key, base64 so the browser treats it as opaque text
    raw = json.dumps(key, separators=(",", ":")).encode()
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def _decode_cursor(cursor: str) -> dict:
    try:
        padded = cursor + "=" * (-len(cursor) % 4)
        key = json.loads(base64.urlsafe_b64decode(padded.encode()))
    except ValueError:  # bad base64, bad JSON or bad text all come here
        raise HTTPException(status_code=400, detail="Bad cursor")
    valid = (
        isinstance(key, dict)
        and set(key) == {"PK", "SK"}
        and all(isinstance(v, str) for v in key.values())
        and key["PK"] == PARTITION
    )
    if not valid:
        raise HTTPException(status_code=400, detail="Bad cursor")
    return key


def _page_of_all(start: dict | None, limit: int) -> tuple[list[dict], dict | None]:
    # Newest first: ScanIndexForward=False reads the sort key from the end, one page at a time
    args = {"ExclusiveStartKey": start} if start else {}
    result = get_table().query(
        KeyConditionExpression="PK = :pk",
        ExpressionAttributeValues={":pk": PARTITION},
        ScanIndexForward=False,
        Limit=limit,
        **args,
    )
    return result.get("Items", []), result.get("LastEvaluatedKey")


def _page_of_own(email: str, start: dict | None, limit: int) -> tuple[list[dict], dict | None]:
    # DynamoDB filters after reading, so keep reading until the page is full, plus one to know if
    # more follow. Reads past other people's requests: fine for now, add an index if the list grows large.
    # Requests saved before owners existed have no owner, so only the admins see them.
    found: list[dict] = []
    args = {"ExclusiveStartKey": start} if start else {}
    while True:
        result = get_table().query(
            KeyConditionExpression="PK = :pk",
            ExpressionAttributeValues={":pk": PARTITION},
            FilterExpression=Attr("owner").eq(email),
            ScanIndexForward=False,
            **args,
        )
        found += result.get("Items", [])
        last = result.get("LastEvaluatedKey")
        if len(found) > limit or not last:
            break
        args = {"ExclusiveStartKey": last}
    items = found[:limit]
    # The cursor is the person's own last item, so it never carries someone else's request id
    more = len(found) > limit
    return items, {"PK": items[-1]["PK"], "SK": items[-1]["SK"]} if more else None


@router.get("")
def list_requests(
    scope: Literal["mine", "all"] = "mine",
    cursor: str | None = None,
    limit: int = Query(PAGE_SIZE, ge=1, le=MAX_PAGE_SIZE),
    authorization: str | None = Header(default=None),
):
    email = email_from_header(authorization)
    if not email:
        return JSONResponse(status_code=401, content={"detail": "Not signed in."})
    if scope == "all" and get_role(email) not in ROLES_THAT_MANAGE_REQUESTS:
        return JSONResponse(status_code=403, content={"detail": "Not allowed for this role."})

    start = _decode_cursor(cursor) if cursor else None
    items, last = _page_of_all(start, limit) if scope == "all" else _page_of_own(email, start, limit)
    return {
        "items": [_to_public(i) for i in items],
        # null means this was the last page
        "nextCursor": _encode_cursor(last) if last else None,
    }


def delete_requests_of(email: str) -> None:
    own = query_all(
        KeyConditionExpression="PK = :pk",
        ExpressionAttributeValues={":pk": PARTITION},
        FilterExpression=Attr("owner").eq(email),
    )
    for item in own:
        get_table().delete_item(Key={"PK": item["PK"], "SK": item["SK"]})


class StatusIn(BaseModel):
    status: Literal["review", "arranged", "delivered"]


def _find_request_key(request_id: str) -> dict | None:
    # The sort key starts with the time, so the item is found by its id. A full pass over the
    # requests partition: fine for now, add an index if the list grows large.
    table = get_table()
    kwargs = {
        "KeyConditionExpression": "PK = :pk",
        "ExpressionAttributeValues": {":pk": PARTITION},
        "FilterExpression": Attr("id").eq(request_id),
        "ProjectionExpression": "PK, SK",
    }
    while True:
        result = table.query(**kwargs)
        for item in result.get("Items", []):
            return {"PK": item["PK"], "SK": item["SK"]}
        last = result.get("LastEvaluatedKey")
        if not last:
            return None
        kwargs["ExclusiveStartKey"] = last


@router.patch("/{request_id}/status")
def update_status(
    request_id: str,
    body: StatusIn,
    authorization: str | None = Header(default=None),
):
    # Only the Aushadhi admin (or platform admin) may change a status
    email = email_from_header(authorization)
    if not email:
        return JSONResponse(status_code=401, content={"detail": "Not signed in."})
    if get_role(email) not in ROLES_THAT_MANAGE_REQUESTS:
        return JSONResponse(status_code=403, content={"detail": "Not allowed for this role."})

    key = _find_request_key(request_id)
    if key is None:
        raise HTTPException(status_code=404, detail="Request not found")
    try:
        updated = get_table().update_item(
            Key=key,
            UpdateExpression="SET #s = :s",
            # The sender took a cancelled request back, so there is nothing left to arrange
            ConditionExpression=Attr("status").not_exists() | Attr("status").ne(CANCELLED),
            ExpressionAttributeNames={"#s": "status"},
            ExpressionAttributeValues={":s": body.status},
            ReturnValues="ALL_NEW",
        )
    except get_table().meta.client.exceptions.ConditionalCheckFailedException:
        return JSONResponse(status_code=409, content={"detail": "This request was cancelled."})
    saved = updated["Attributes"]
    activity.record("request.status", activity.REQUESTS, email, request=request_id, status=body.status, sadhu=saved.get("sadhu"))
    return _to_public(saved)



@router.post("/{request_id}/cancel")
def cancel_request(request_id: str, authorization: str | None = Header(default=None)):
    # The person who sent a request may take it back, but only while it is still being checked.
    # Once the coordinator has arranged it, cancelling is for a phone call, not a button.
    email = email_from_header(authorization)
    if not email:
        return JSONResponse(status_code=401, content={"detail": "Not signed in."})
    key = _find_request_key(request_id)
    if key is None:
        raise HTTPException(status_code=404, detail="Request not found")
    try:
        updated = get_table().update_item(
            Key=key,
            UpdateExpression="SET #s = :c",
            # Checked and changed in one step, so an admin moving it on at the same moment wins cleanly
            ConditionExpression=Attr("owner").eq(email) & (Attr("status").not_exists() | Attr("status").eq(DEFAULT_STATUS)),
            ExpressionAttributeNames={"#s": "status"},
            ExpressionAttributeValues={":c": CANCELLED},
            ReturnValues="ALL_NEW",
        )
    except get_table().meta.client.exceptions.ConditionalCheckFailedException:
        item = get_table().get_item(Key=key).get("Item", {})
        if item.get("owner") != email:
            # Someone else's request: answer as if it did not exist, so ids cannot be probed
            raise HTTPException(status_code=404, detail="Request not found")
        return JSONResponse(status_code=409, content={"detail": "This request can no longer be cancelled."})
    saved = updated["Attributes"]
    activity.record("request.cancelled", activity.REQUESTS, email, request=request_id, sadhu=saved.get("sadhu"))
    return _to_public(saved)
