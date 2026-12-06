"""Sadhu-seva requests: save a new request and list all of them, newest first.

Storage: the single DynamoDB table (see db.py). Every request is one item:
  PK = "REQUEST"                      (one partition holds all requests)
  SK = "<created_at ISO time>#<id>"   (sorts by time, so the newest is read first)
"""
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.db import get_table

router = APIRouter(prefix="/requests", tags=["requests"])

PARTITION = "REQUEST"
LIST_LIMIT = 100


class RequestIn(BaseModel):
    """What the browser sends. The id is made in the browser, like the prototype does."""
    id: str = Field(min_length=1, max_length=40)
    sadhu: str = Field(min_length=1, max_length=200)
    med: str = Field(min_length=1, max_length=300)
    place: str = Field(default="", max_length=300)
    name: str = Field(default="", max_length=200)
    sent: str = Field(min_length=1, max_length=60)


def _to_item(req: RequestIn) -> dict:
    # Server time decides the sort order, so a wrong clock in the browser cannot reorder the list
    created_at = datetime.now(timezone.utc).isoformat()
    return {
        "PK": PARTITION,
        "SK": f"{created_at}#{req.id}",
        "id": req.id,
        "sadhu": req.sadhu,
        "med": req.med,
        "place": req.place,
        "name": req.name,
        "sent": req.sent,
        "created_at": created_at,
    }


def _to_public(item: dict) -> dict:
    # Hide the key fields from the API response
    return {k: item[k] for k in ("id", "sadhu", "med", "place", "name", "sent", "created_at")}


@router.post("", status_code=201)
def create_request(body: RequestIn):
    item = _to_item(body)
    get_table().put_item(Item=item)
    return _to_public(item)


@router.get("")
def list_requests():
    # Newest first: ScanIndexForward=False reads the sort key from the end
    result = get_table().query(
        KeyConditionExpression="PK = :pk",
        ExpressionAttributeValues={":pk": PARTITION},
        ScanIndexForward=False,
        Limit=LIST_LIMIT,
    )
    return {"items": [_to_public(i) for i in result.get("Items", [])]}
