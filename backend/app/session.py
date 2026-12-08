"""Sign-in sessions. After a correct email code, the browser gets a random token.

Rules:
- The token is random and is shown to the browser once. Only its SHA-256 hash is stored.
- A session lasts 30 days, then it is no longer accepted.
- Logging out deletes the session at once.

Storage: one item per session in the single DynamoDB table.
  PK = "SESSION#<sha256 of token>", SK = "SESSION". The ttl attribute lets DynamoDB clean up old items.
"""
import hashlib
import secrets
import time

from app.db import get_table

SESSION_TTL_SECONDS = 30 * 24 * 60 * 60


def _key(token: str) -> dict:
    digest = hashlib.sha256(token.encode()).hexdigest()
    return {"PK": f"SESSION#{digest}", "SK": "SESSION"}


def create_session(email: str) -> str:
    token = secrets.token_urlsafe(32)
    now = int(time.time())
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
    get_table().delete_item(Key=_key(token))
