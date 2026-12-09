"""Sign-in sessions. After a correct email code, the browser gets a random token.

Rules:
- The token is random and is shown to the browser once. Only its SHA-256 hash is stored.
- A session lasts 30 days, then it is no longer accepted.
- Logging out deletes the session at once.

Storage: one item per session in the single DynamoDB table.
  PK = "SESSION#<sha256 of token>", SK = "SESSION". The ttl attribute lets DynamoDB clean up old items.
  PK = "USER#<email>", SK = "SESSION#<sha256 of token>" lists a person's sessions, so deleting an account can end them all.
"""
import hashlib
import secrets
import time

from boto3.dynamodb.conditions import Key

from app.db import get_table, query_all
from app.otp import normalise_email

SESSION_TTL_SECONDS = 30 * 24 * 60 * 60


def _digest(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _key(token: str) -> dict:
    return {"PK": f"SESSION#{_digest(token)}", "SK": "SESSION"}


def _list_key(email: str, token: str) -> dict:
    return {"PK": f"USER#{normalise_email(email)}", "SK": f"SESSION#{_digest(token)}"}


def create_session(email: str) -> str:
    token = secrets.token_urlsafe(32)
    now = int(time.time())
    # The list entry first, so there is never a session that deleting the account would miss
    get_table().put_item(Item={**_list_key(email, token), "ttl": now + SESSION_TTL_SECONDS})
    get_table().put_item(
        Item={
            **_key(token),
            "email": email,
            "created_at": now,
            "expires_at": now + SESSION_TTL_SECONDS,
            "ttl": now + SESSION_TTL_SECONDS,
        }
    )
    return token


def email_for_token(token: str) -> str | None:
    """The signed-in email for this token, or None if the token is unknown or expired."""
    if not token:
        return None
    item = get_table().get_item(Key=_key(token)).get("Item")
    if not item or int(item["expires_at"]) < int(time.time()):
        return None
    return item["email"]


def email_from_header(authorization: str | None) -> str | None:
    """The email behind "Authorization: Bearer <token>", or None if the token is missing or unknown."""
    prefix = "Bearer "
    token = authorization[len(prefix):].strip() if authorization and authorization.startswith(prefix) else ""
    return email_for_token(token)


def end_session(token: str) -> None:
    old = get_table().delete_item(Key=_key(token), ReturnValues="ALL_OLD").get("Attributes")
    if old:
        get_table().delete_item(Key=_list_key(old["email"], token))


def end_all_sessions(email: str) -> None:
    """Sign this person out on every device."""
    table = get_table()
    condition = Key("PK").eq(f"USER#{normalise_email(email)}") & Key("SK").begins_with("SESSION#")
    for item in query_all(KeyConditionExpression=condition):
        # The list entry's sort key is the session's own partition key
        table.delete_item(Key={"PK": item["SK"], "SK": "SESSION"})
        table.delete_item(Key={"PK": item["PK"], "SK": item["SK"]})
