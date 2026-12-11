"""The activity timeline the admins see: who joined, new requests and suggestions, and every admin change.

Each entry belongs to one area, and each admin role sees only its own areas.
Writing an entry never stops the action it records: a failed write is logged and the action goes on.

Storage: the single DynamoDB table (see db.py).
  PK = "ACTIVITY", SK = "<ISO time>#<random>"   (one partition, so the newest come first in one query)
  Attributes: kind, area, at, actor (email, or "" for a guest), and short details for the screen.
"""
import logging
import secrets
from datetime import datetime, timezone

from boto3.dynamodb.conditions import Attr

from app.db import get_table, query_all
from app.roles import AUSHADHI_ADMIN, PLATFORM_ADMIN

log = logging.getLogger(__name__)

PARTITION = "ACTIVITY"

# Areas, and which admin roles see each one
PEOPLE, REQUESTS, SUGGESTIONS, ROLES_AREA, CONTENT = "people", "requests", "suggestions", "roles", "content"
AREAS_FOR_ROLE = {
    PLATFORM_ADMIN: (PEOPLE, REQUESTS, SUGGESTIONS, ROLES_AREA, CONTENT),
    # Content: the Aushadhi admin edits the medicine list, so sees list changes too
    AUSHADHI_ADMIN: (REQUESTS, CONTENT),
}
ADMIN_ROLES = tuple(AREAS_FOR_ROLE)

# Details longer than this are cut, so the timeline stays short and small
MAX_DETAIL = 120


def _short(value):
    if isinstance(value, str) and len(value) > MAX_DETAIL:
        return value[: MAX_DETAIL - 1] + "…"
    return value


def record(kind: str, area: str, actor: str | None = None, **details) -> None:
    """Add one entry. kind is like "request.created"; details are what the screen shows (no secrets)."""
    try:
        now = datetime.now(timezone.utc).isoformat()
        item = {"PK": PARTITION, "SK": f"{now}#{secrets.token_hex(4)}", "kind": kind, "area": area, "at": now, "actor": actor or ""}
        item.update({k: _short(v) for k, v in details.items() if v not in (None, "")})
        get_table().put_item(Item=item)
    except Exception:  # the action itself has already succeeded
        log.exception("Could not record activity %s", kind)


def to_public(item: dict) -> dict:
    return {k: v for k, v in item.items() if k not in ("PK", "SK")}


def page(areas: tuple[str, ...], start: dict | None, limit: int) -> tuple[list[dict], dict | None]:
    """Newest first, only the given areas. Reads on until the page is full, plus one to know if more follow."""
    found: list[dict] = []
    args = {"ExclusiveStartKey": start} if start else {}
    while True:
        result = get_table().query(
            KeyConditionExpression="PK = :pk",
            ExpressionAttributeValues={":pk": PARTITION},
            FilterExpression=Attr("area").is_in(list(areas)),
            ScanIndexForward=False,
            **args,
        )
        found += result.get("Items", [])
        last = result.get("LastEvaluatedKey")
        if len(found) > limit or not last:
            break
        args = {"ExclusiveStartKey": last}
    items = found[:limit]
    more = len(found) > limit
    return items, {"PK": items[-1]["PK"], "SK": items[-1]["SK"]} if more else None


def forget_person(email: str) -> None:
    """When an account is deleted, its entries go too: the ones the person did and the ones about them."""
    table = get_table()
    mine = query_all(
        KeyConditionExpression="PK = :pk",
        ExpressionAttributeValues={":pk": PARTITION},
        FilterExpression=Attr("actor").eq(email) | Attr("person").eq(email),
        ProjectionExpression="PK, SK",
    )
    for item in mine:
        table.delete_item(Key={"PK": item["PK"], "SK": item["SK"]})
