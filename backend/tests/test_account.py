from fastapi.testclient import TestClient

from app.db import get_table
from app.main import app
from app.mailer import Mailer
from app.otp import request_code
from app.roles import get_role, set_role
from app.session import create_session, email_for_token, end_session

REQUEST = {"sadhu": "मुनि श्री योगसागर जी महाराज", "med": "सौंफ", "name": "रमेश", "mobile": "+919000000000", "sent": "आज"}
VOLUNTEER = {"name": "रमेश", "city": "पुणे", "mobile": "+919000000000"}


def _headers(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def _fill(client: TestClient, email: str) -> str:
    token = create_session(email)
    for n in range(3):
        assert client.post("/requests", json={**REQUEST, "id": f"{email}-{n}"}, headers=_headers(token)).status_code == 201
    assert client.put("/volunteers/me", json=VOLUNTEER, headers=_headers(token)).status_code == 200
    # The base Mailer sends nothing
    request_code(email, Mailer())
    return token


def test_deletes_everything_about_the_person_and_nothing_else(aws):
    client = TestClient(app)
    keep = _fill(client, "keep@example.com")
    set_role("keep@example.com", "aushadhi_admin")
    before = get_table().scan()["Items"]

    gone = _fill(client, "gone@example.com")
    other_phone = create_session("gone@example.com")
    set_role("gone@example.com", "platform_admin")
    assert client.delete("/account", headers=_headers(gone)).json() == {"deleted": True}

    # The table is exactly as it was before this person existed
    def by_key(items):
        return sorted(items, key=lambda i: (i["PK"], i["SK"]))

    assert by_key(get_table().scan()["Items"]) == by_key(before)
    assert email_for_token(gone) is None and email_for_token(other_phone) is None
    assert email_for_token(keep) == "keep@example.com"


def test_can_sign_in_again_as_a_new_person(aws):
    client = TestClient(app)
    set_role("a@example.com", "platform_admin")
    client.delete("/account", headers=_headers(_fill(client, "a@example.com")))
    headers = _headers(create_session("a@example.com"))
    assert get_role("a@example.com") is None
    assert client.get("/requests", headers=headers).json()["items"] == []
    assert client.get("/volunteers/me", headers=headers).json() == {"registration": None}


def test_needs_sign_in(aws):
    assert TestClient(app).delete("/account").status_code == 401


def test_a_failed_delete_can_be_tried_again(aws, monkeypatch):
    client = TestClient(app, raise_server_exceptions=False)
    token = _fill(client, "a@example.com")
    with monkeypatch.context() as patch:
        patch.setattr("app.account_api.remove_role", lambda email: 1 / 0)
        assert client.delete("/account", headers=_headers(token)).status_code == 500
    assert client.delete("/account", headers=_headers(token)).status_code == 200
    assert get_table().scan()["Items"] == []


def test_logout_leaves_nothing_behind(aws):
    end_session(create_session("a@example.com"))
    assert get_table().scan()["Items"] == []
