"""Give a person a role. Run from the backend folder, with the same settings as the API.

Example (local DynamoDB):
  DYNAMODB_ENDPOINT=http://localhost:8000 .venv/bin/python scripts/set_role.py ravi@example.com platform_admin
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.roles import ROLES, set_role  # noqa: E402


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(f"Usage: set_role.py <email> <role>. Roles: {', '.join(ROLES)}")
    email, role = sys.argv[1], sys.argv[2]
    set_role(email, role)
    print(f"{email} is now {role}")


if __name__ == "__main__":
    main()
