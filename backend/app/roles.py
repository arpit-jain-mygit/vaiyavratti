"""User roles. Each signed-in person has at most one role, stored on their profile item.

Storage: one item per person in the single DynamoDB table.
  PK = "USER#<email>", SK = "PROFILE", attribute role.

Who may do what is not decided here yet: it will be written as rules for each role.
A person with no role is signed in but has no role-based access.
"""
from app.db import get_table
from app.otp import normalise_email

PLATFORM_ADMIN = "platform_admin"
SADHU_PRATINIDHI = "sadhu_pratinidhi"
AUSHADHI_ADMIN = "aushadhi_admin"
ROLES = (PLATFORM_ADMIN, SADHU_PRATINIDHI, AUSHADHI_ADMIN)


def _key(email: str) -> dict:
    return {"PK": f"USER#{normalise_email(email)}", "SK": "PROFILE"}


def set_role(email: str, role: str) -> None:
    if role not in ROLES:
        raise ValueError(f"Unknown role {role!r}. Use one of: {', '.join(ROLES)}")
    get_table().put_item(Item={**_key(email), "role": role})


def get_role(email: str) -> str | None:
    item = get_table().get_item(Key=_key(email)).get("Item")
    return item["role"] if item else None


def remove_role(email: str) -> None:
    get_table().delete_item(Key=_key(email))
