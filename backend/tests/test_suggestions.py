from fastapi.testclient import TestClient

from app.main import app
from app.roles import PLATFORM_ADMIN, set_role
from app.session import create_session


def _admin() -> dict:
    set_role("admin@example.com", PLATFORM_ADMIN)
    return {"Authorization": f"Bearer {create_session('admin@example.com')}"}


def test_a_guest_can_send_a_suggestion_without_name_or_number(aws):
    client = TestClient(app)
    assert client.post("/suggestions", json={"text": "  रविवार को भी सेवा हो  "}).status_code == 201
    [saved] = client.get("/suggestions", headers=_admin()).json()["suggestions"]
    assert saved["text"] == "रविवार को भी सेवा हो"
    assert (saved["name"], saved["mobile"], saved["email"]) == ("", "", "")


def test_a_logged_in_person_is_known_by_their_email(aws, signed_in):
    client = TestClient(app)
    body = {"text": "सूची में शहर जोड़ें", "name": "रमेश", "mobile": "+919000000000"}
    assert client.post("/suggestions", json=body, headers=signed_in).status_code == 201
    [saved] = client.get("/suggestions", headers=_admin()).json()["suggestions"]
    assert saved | {"sent_at": "", "id": ""} == {**body, "email": "viewer@example.com", "sent_at": "", "id": "", "status": "new", "comments": []}


def test_newest_first(aws):
    client = TestClient(app)
    for text in ("पहला", "दूसरा"):
        client.post("/suggestions", json={"text": text})
    assert [s["text"] for s in client.get("/suggestions", headers=_admin()).json()["suggestions"]] == ["दूसरा", "पहला"]


def test_refuses_an_empty_suggestion_or_a_wrong_number(aws):
    client = TestClient(app)
    assert client.post("/suggestions", json={"text": "   "}).status_code == 422
    assert client.post("/suggestions", json={"text": "ठीक", "mobile": "call me"}).status_code == 422
    assert client.post("/suggestions", json={"text": "x" * 2001}).status_code == 422


def test_only_the_platform_admin_reads_them(aws, signed_in):
    client = TestClient(app)
    assert client.get("/suggestions").status_code == 401
    assert client.get("/suggestions", headers=signed_in).status_code == 403
