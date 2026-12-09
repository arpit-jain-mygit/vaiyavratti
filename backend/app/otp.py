"""Email login codes (OTP).

Flow:
1. request_code(email): make a 6-digit code, store only its hash, email the code.
2. verify_code(email, code): check the code. Right code = it is used up. Wrong code = one attempt is counted.

Rules:
- A code expires after 10 minutes.
- After 5 wrong attempts the code is locked. The user must request a new one.
- A new code can be requested at most once every 60 seconds per email.
- A code can be used once only.

Storage: one item per email in the single DynamoDB table.
  PK = "OTP#<email>", SK = "CODE". The ttl attribute lets DynamoDB clean up old items.
"""
import hashlib
import hmac
import secrets
import time

from botocore.exceptions import ClientError

from app.config import settings
from app.db import get_table
from app.mailer import Mailer

CODE_LENGTH = 6
CODE_TTL_SECONDS = 10 * 60
MAX_ATTEMPTS = 5
RESEND_COOLDOWN_SECONDS = 60


class OtpError(Exception):
    """Raised with a short, user-safe message. The API turns it into an HTTP error."""

    def __init__(self, message: str, status_code: int):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def normalise_email(email: str) -> str:
    return email.strip().lower()


def _key(email: str) -> dict:
    return {"PK": f"OTP#{normalise_email(email)}", "SK": "CODE"}


def _hash(email: str, code: str) -> str:
    # Keyed hash (HMAC): a stolen table alone is not enough to guess codes
    if not settings.otp_secret:
        raise RuntimeError("OTP_SECRET is not set")
    message = f"{normalise_email(email)}:{code}".encode()
    return hmac.new(settings.otp_secret.encode(), message, hashlib.sha256).hexdigest()


def _new_code() -> str:
    # secrets, not random: codes must not be predictable
    return f"{secrets.randbelow(10 ** CODE_LENGTH):0{CODE_LENGTH}d}"


def request_code(email: str, mailer: Mailer) -> None:
    table = get_table()
    now = int(time.time())

    existing = table.get_item(Key=_key(email)).get("Item")
    if existing and now - int(existing["sent_at"]) < RESEND_COOLDOWN_SECONDS:
        raise OtpError("Please wait a minute before asking for another code.", 429)

    code = _new_code()
    table.put_item(
        Item={
            **_key(email),
            "code_hash": _hash(email, code),
            "sent_at": now,
            "expires_at": now + CODE_TTL_SECONDS,
            "ttl": now + CODE_TTL_SECONDS,
            "attempts": 0,
        }
    )
    mailer.send(
        to=normalise_email(email),
        subject="Your Vaiyavratti login code",
        body=(
            f"Your login code is {code}.\n\n"
            f"It works for 10 minutes. If you did not ask for it, ignore this email."
        ),
    )


def forget_code(email: str) -> None:
    get_table().delete_item(Key=_key(email))


def verify_code(email: str, code: str) -> None:
    table = get_table()
    now = int(time.time())
    item = table.get_item(Key=_key(email)).get("Item")

    if not item or int(item["expires_at"]) < now:
        raise OtpError("This code has expired or was never sent. Ask for a new one.", 401)
    if int(item["attempts"]) >= MAX_ATTEMPTS:
        raise OtpError("Too many wrong tries. Ask for a new code.", 423)

    if hmac.compare_digest(item["code_hash"], _hash(email, code.strip())):
        # Used up: delete the code so it cannot be used twice
        table.delete_item(Key=_key(email))
        return

    # Wrong code: count the attempt. The condition stops two requests from both
    # counting the same try past the limit.
    try:
        table.update_item(
            Key=_key(email),
            UpdateExpression="ADD attempts :one",
            ConditionExpression="attempts < :max",
            ExpressionAttributeValues={":one": 1, ":max": MAX_ATTEMPTS},
        )
    except ClientError:
        pass
    raise OtpError("That code is not right.", 401)
