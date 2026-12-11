# Tests for the admin area: the activity timeline, the counts, suggestion status and comments, and roles.
from fastapi.testclient import TestClient

from app.main import app
from app.roles import AUSHADHI_ADMIN, PLATFORM_ADMIN, SADHU_PRATINIDHI, get_role, set_role
from app.session import create_session

REQUEST = {"sadhu": "मुनि श्री योगसागर जी महाराज", "med": "सौंफ", "name": "रमेश", "sent": "आज"}
VOLUNTEER = {"name": "रमेश", "city": "पुणे", "mobile": "+919000000000"}


def _as(email: str, role: str | None = None) -> dict:
    if role:
        set_role(email, role)
    return {"Authorization": f"Bearer {create_session(email)}"}


def _kinds(client: TestClient, headers: dict) -> list[str]:
    return [i["kind"] for i in client.get("/admin/activity", headers=headers).json()["items"]]


def _one_suggestion(client: TestClient, admin: dict) -> dict:
    client.post("/suggestions", json={"text": "रविवार को भी सेवा हो"})
    [saved] = client.get("/suggestions", headers=admin).json()["suggestions"]
    return saved


# --- the timeline ---------------------------------------------------------------------------

def test_the_timeline_records_each_action_newest_first(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    person = _as("ravi@example.com")
    client.put("/volunteers/me", json=VOLUNTEER, headers=person)
    client.post("/requests", json={**REQUEST, "id": "SS-1"}, headers=person)
    client.patch("/requests/SS-1/status", json={"status": "arranged"}, headers=admin)
    client.post("/suggestions", json={"text": "अच्छा काम"})

    assert _kinds(client, admin) == ["suggestion.created", "request.status", "request.created", "person.joined"]
    newest_request = next(i for i in client.get("/admin/activity", headers=admin).json()["items"] if i["kind"] == "request.status")
    assert newest_request | {"at": ""} == {
        "kind": "request.status", "area": "requests", "at": "", "actor": "admin@example.com",
        "request": "SS-1", "status": "arranged", "sadhu": REQUEST["sadhu"],
    }


def test_changing_your_details_later_is_not_a_new_join(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    person = _as("ravi@example.com")
    client.put("/volunteers/me", json=VOLUNTEER, headers=person)
    client.put("/volunteers/me", json={**VOLUNTEER, "city": "इंदौर"}, headers=person)
    assert _kinds(client, admin) == ["person.joined"]


def test_signing_up_and_cancelling_are_recorded(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    token = client.post("/volunteers/signup", json={**VOLUNTEER, "email": "new@example.com"}).json()["token"]
    person = {"Authorization": f"Bearer {token}"}
    client.post("/requests", json={**REQUEST, "id": "SS-2"}, headers=person)
    client.post("/requests/SS-2/cancel", headers=person)
    assert _kinds(client, admin) == ["request.cancelled", "request.created", "person.joined"]


def test_the_aushadhi_admin_sees_only_requests(aws):
    client = TestClient(app)
    aushadhi = _as("aushadhi@example.com", AUSHADHI_ADMIN)
    person = _as("ravi@example.com")
    client.put("/volunteers/me", json=VOLUNTEER, headers=person)
    client.post("/requests", json={**REQUEST, "id": "SS-3"}, headers=person)
    client.post("/suggestions", json={"text": "x"})
    assert _kinds(client, aushadhi) == ["request.created"]


def test_the_timeline_comes_in_pages(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    for n in range(5):
        client.post("/suggestions", json={"text": f"सुझाव {n}"})
    first = client.get("/admin/activity?limit=3", headers=admin).json()
    second = client.get(f"/admin/activity?limit=3&cursor={first['nextCursor']}", headers=admin).json()
    texts = [i["text"] for i in first["items"] + second["items"]]
    assert texts == [f"सुझाव {n}" for n in (4, 3, 2, 1, 0)]
    assert second["nextCursor"] is None
    assert client.get("/admin/activity?cursor=bad", headers=admin).status_code == 400


def test_long_details_are_cut(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    client.post("/suggestions", json={"text": "क" * 500})
    [entry] = client.get("/admin/activity", headers=admin).json()["items"]
    assert len(entry["text"]) == 120 and entry["text"].endswith("…")


def test_only_admins_see_the_timeline_and_counts(aws):
    client = TestClient(app)
    for path in ("/admin/activity", "/admin/overview"):
        assert client.get(path).status_code == 401
        assert client.get(path, headers=_as("p@example.com")).status_code == 403
        assert client.get(path, headers=_as("s@example.com", SADHU_PRATINIDHI)).status_code == 403


def test_a_deleted_account_leaves_no_timeline_entries(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    person = _as("ravi@example.com")
    client.put("/volunteers/me", json=VOLUNTEER, headers=person)
    client.post("/requests", json={**REQUEST, "id": "SS-4"}, headers=person)
    client.post("/requests", json={**REQUEST, "id": "SS-5"}, headers=_as("other@example.com"))
    client.delete("/account", headers=person)
    assert _kinds(client, admin) == ["request.created"]


# --- the counts -----------------------------------------------------------------------------

def test_the_overview_counts_each_area(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    person = _as("ravi@example.com")
    client.put("/volunteers/me", json=VOLUNTEER, headers=person)
    for n in range(3):
        client.post("/requests", json={**REQUEST, "id": f"SS-{n}"}, headers=person)
    client.patch("/requests/SS-0/status", json={"status": "delivered"}, headers=admin)
    client.post("/suggestions", json={"text": "x"})

    body = client.get("/admin/overview", headers=admin).json()
    assert body["role"] == PLATFORM_ADMIN
    assert body["counts"] == {
        "people": {"total": 1, "thisWeek": 1, "lastWeek": 0},
        "requests": {"total": 3, "byStatus": {"delivered": 1, "review": 2}, "thisWeek": 3, "lastWeek": 0},
        "suggestions": {"total": 1, "byStatus": {"new": 1}, "thisWeek": 1, "lastWeek": 0},
    }


def test_the_aushadhi_admin_gets_request_counts_only(aws):
    client = TestClient(app)
    body = client.get("/admin/overview", headers=_as("a@example.com", AUSHADHI_ADMIN)).json()
    assert list(body["counts"]) == ["requests"] and body["areas"] == ["requests", "content"]


# --- suggestions ----------------------------------------------------------------------------

def test_an_admin_moves_a_suggestion_through_its_statuses(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    saved = _one_suggestion(client, admin)
    assert saved["status"] == "new"
    for status in ("in_progress", "done", "closed", "new"):
        answer = client.patch(f"/suggestions/{saved['id']}/status", json={"status": status}, headers=admin)
        assert answer.status_code == 200 and answer.json()["status"] == status
    assert client.patch(f"/suggestions/{saved['id']}/status", json={"status": "maybe"}, headers=admin).status_code == 422
    assert _kinds(client, admin).count("suggestion.status") == 4


def test_an_old_suggestion_without_status_counts_as_new(aws):
    from app.db import get_table

    get_table().put_item(Item={"PK": "SUGGESTION", "SK": "2026-01-01T00:00:00+00:00#abcd", "text": "पुराना", "sent_at": "2026-01-01T00:00:00+00:00"})
    [old] = TestClient(app).get("/suggestions", headers=_as("admin@example.com", PLATFORM_ADMIN)).json()["suggestions"]
    assert (old["status"], old["comments"]) == ("new", [])


def test_admins_add_comments_oldest_first(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    other = _as("second@example.com", PLATFORM_ADMIN)
    saved = _one_suggestion(client, admin)
    client.post(f"/suggestions/{saved['id']}/comments", json={"text": "  फ़ोन किया  "}, headers=admin)
    answer = client.post(f"/suggestions/{saved['id']}/comments", json={"text": "अगले हफ़्ते से शुरू"}, headers=other)
    assert answer.status_code == 201
    assert [(c["by"], c["text"]) for c in answer.json()["comments"]] == [
        ("admin@example.com", "फ़ोन किया"), ("second@example.com", "अगले हफ़्ते से शुरू"),
    ]
    assert client.post(f"/suggestions/{saved['id']}/comments", json={"text": "   "}, headers=admin).status_code == 422
    assert client.post(f"/suggestions/{saved['id']}/comments", json={"text": "x" * 1001}, headers=admin).status_code == 422


def test_an_unknown_suggestion_is_not_found(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    for bad in ("bm90LXRoZXJl", "%%%"):
        assert client.patch(f"/suggestions/{bad}/status", json={"status": "done"}, headers=admin).status_code == 404
        assert client.post(f"/suggestions/{bad}/comments", json={"text": "x"}, headers=admin).status_code == 404


def test_only_the_platform_admin_changes_suggestions(aws):
    client = TestClient(app)
    saved = _one_suggestion(client, _as("admin@example.com", PLATFORM_ADMIN))
    for headers, code in ((None, 401), (_as("p@example.com"), 403), (_as("a@example.com", AUSHADHI_ADMIN), 403)):
        kwargs = {"headers": headers} if headers else {}
        assert client.patch(f"/suggestions/{saved['id']}/status", json={"status": "done"}, **kwargs).status_code == code
        assert client.post(f"/suggestions/{saved['id']}/comments", json={"text": "x"}, **kwargs).status_code == code


# --- roles ----------------------------------------------------------------------------------

def test_the_platform_admin_gives_and_takes_roles(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    answer = client.put("/admin/roles", json={"email": " Ravi@Example.com ", "role": AUSHADHI_ADMIN}, headers=admin)
    assert answer.json() == {"email": "ravi@example.com", "role": AUSHADHI_ADMIN}
    assert get_role("ravi@example.com") == AUSHADHI_ADMIN
    client.put("/admin/roles", json={"email": "ravi@example.com", "role": None}, headers=admin)
    assert get_role("ravi@example.com") is None

    entries = client.get("/admin/activity", headers=admin).json()["items"]
    assert [(e["kind"], e.get("before"), e.get("role")) for e in entries] == [
        ("role.changed", AUSHADHI_ADMIN, None), ("role.changed", None, AUSHADHI_ADMIN),
    ]


def test_the_people_list_shows_roles(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    client.put("/volunteers/me", json=VOLUNTEER, headers=_as("ravi@example.com", AUSHADHI_ADMIN))
    client.put("/volunteers/me", json=VOLUNTEER, headers=_as("mohan@example.com"))
    roles = {p["email"]: p["role"] for p in client.get("/volunteers", headers=admin).json()["items"]}
    assert roles == {"ravi@example.com": AUSHADHI_ADMIN, "mohan@example.com": None}


def test_role_changes_are_refused_when_not_allowed(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    body = {"email": "ravi@example.com", "role": AUSHADHI_ADMIN}
    assert client.put("/admin/roles", json=body).status_code == 401
    assert client.put("/admin/roles", json=body, headers=_as("p@example.com")).status_code == 403
    assert client.put("/admin/roles", json=body, headers=_as("a@example.com", AUSHADHI_ADMIN)).status_code == 403
    assert client.put("/admin/roles", json={**body, "role": "king"}, headers=admin).status_code == 422
    assert client.put("/admin/roles", json={**body, "email": "not-an-email"}, headers=admin).status_code == 422
    # Nobody locks themselves out
    assert client.put("/admin/roles", json={"email": "ADMIN@example.com", "role": None}, headers=admin).status_code == 409
    assert get_role("admin@example.com") == PLATFORM_ADMIN
    assert get_role("ravi@example.com") is None


def test_a_failing_timeline_write_does_not_stop_the_action(aws, monkeypatch):
    client = TestClient(app)

    def broken(*args, **kwargs):
        raise RuntimeError("DynamoDB is down")

    monkeypatch.setattr("app.activity.get_table", broken)
    assert client.post("/suggestions", json={"text": "फिर भी सहेजा जाए"}).status_code == 201


def test_admin_emails_from_the_settings_are_platform_admins(aws, monkeypatch):
    monkeypatch.setenv("ADMIN_EMAILS", " Boss@Example.com , second@example.com,")
    client = TestClient(app)
    boss = _as("boss@example.com")
    assert get_role("BOSS@example.com") == PLATFORM_ADMIN
    assert get_role("second@example.com") == PLATFORM_ADMIN
    assert get_role("other@example.com") is None
    assert client.get("/admin/overview", headers=boss).json()["role"] == PLATFORM_ADMIN
    # Another admin cannot take the role away in the app; it lives in the settings
    other = _as("other@example.com", PLATFORM_ADMIN)
    answer = client.put("/admin/roles", json={"email": "second@example.com", "role": None}, headers=other)
    assert answer.status_code == 409
    assert get_role("second@example.com") == PLATFORM_ADMIN


def test_no_admin_emails_adds_no_admins(aws, monkeypatch):
    monkeypatch.setenv("ADMIN_EMAILS", "")
    assert get_role("boss@example.com") is None
