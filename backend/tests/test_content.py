# Tests for the lists admins edit: medicines, categories, quotes and the sadhu directory.
from fastapi.testclient import TestClient

from app.db import get_table
from app.main import app
from app.roles import AUSHADHI_ADMIN, PLATFORM_ADMIN, SADHU_PRATINIDHI, set_role
from app.session import create_session

MEDICINES = {"medicines": ["त्रिफला चूर्ण", "  सौंफ "], "quantities": ["100 gms"], "defaultPlace": "DJCHC"}
SADHUS = {"items": [
    {"id": "1", "name": "आचार्य श्री समयसागर जी महाराज", "kind": "sadhu", "city": "भोपाल", "travelling": False,
     "contact": {"name": "रमेश जैन", "phone": "+919821045367"}},
    {"id": "new-1", "name": "आर्यिका श्री नई माताजी", "kind": "sadhvi", "hidden": True},
]}


def _as(email: str, role: str | None = None) -> dict:
    if role:
        set_role(email, role)
    return {"Authorization": f"Bearer {create_session(email)}"}


def test_nothing_saved_means_an_empty_answer_that_anyone_can_read(aws):
    answer = TestClient(app).get("/content")
    assert answer.status_code == 200 and answer.json() == {}
    assert "max-age=60" in answer.headers["cache-control"]


def test_saving_a_list_then_reading_it(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    saved = client.put("/content/medicines", json={"version": 0, "data": MEDICINES}, headers=admin)
    assert saved.status_code == 200
    assert saved.json()["version"] == 1
    # Trimmed on the way in
    assert saved.json()["data"]["medicines"] == ["त्रिफला चूर्ण", "सौंफ"]
    public = client.get("/content").json()
    assert public["medicines"]["data"] == saved.json()["data"] and public["medicines"]["version"] == 1
    # Who saved it is not given out
    assert "admin@example.com" not in str(public)


def test_a_save_from_an_old_version_is_refused(aws):
    client = TestClient(app)
    first, second = _as("a1@example.com", PLATFORM_ADMIN), _as("a2@example.com", PLATFORM_ADMIN)
    assert client.put("/content/quotes", json={"version": 0, "data": {"items": [{"text": "अहिंसा परमो धर्मः"}]}}, headers=first).status_code == 200
    # Both started from version 1; the second save loses
    assert client.put("/content/quotes", json={"version": 1, "data": {"items": [{"text": "क"}]}}, headers=first).status_code == 200
    assert client.put("/content/quotes", json={"version": 1, "data": {"items": [{"text": "ख"}]}}, headers=second).status_code == 409
    # Version 0 when it already exists is refused too
    assert client.put("/content/quotes", json={"version": 0, "data": {"items": [{"text": "ग"}]}}, headers=second).status_code == 409
    assert client.get("/content").json()["quotes"]["data"]["items"] == [{"text": "क", "meaning": ""}]


def test_the_sadhu_directory_keeps_hidden_entries_and_contacts(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    saved = client.put("/content/sadhus", json={"version": 0, "data": SADHUS}, headers=admin).json()["data"]["items"]
    assert saved[0]["contact"] == {"name": "रमेश जैन", "phone": "+919821045367"}
    assert saved[1] | {} == {"id": "new-1", "name": "आर्यिका श्री नई माताजी", "kind": "sadhvi", "city": "", "travelling": False, "contact": None, "hidden": True}


def test_wrong_lists_are_refused(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    bad = [
        ("medicines", {**MEDICINES, "medicines": []}),
        ("medicines", {**MEDICINES, "medicines": ["सौंफ", "सौंफ "]}),
        ("medicines", {**MEDICINES, "medicines": ["   "]}),
        ("categories", {"items": [{"key": "medicine", "title": "औषधि"}, {"key": "medicine", "title": "दवा"}]}),
        ("categories", {"items": [{"key": "travel", "title": "x"}]}),
        ("quotes", {"items": []}),
        ("sadhus", {"items": [SADHUS["items"][0], SADHUS["items"][0]]}),
        ("sadhus", {"items": [{**SADHUS["items"][0], "contact": {"name": "x", "phone": "call me"}}]}),
        ("sadhus", {"items": [{**SADHUS["items"][0], "id": "bad id!"}]}),
        ("sadhus", {"items": [{**SADHUS["items"][0], "kind": "monk"}]}),
    ]
    for kind, data in bad:
        assert client.put(f"/content/{kind}", json={"version": 0, "data": data}, headers=admin).status_code == 422, (kind, data)
    assert client.put("/content/recipes", json={"version": 0, "data": {}}, headers=admin).status_code == 422
    assert client.get("/content").json() == {}


def test_who_may_save_which_list(aws):
    client = TestClient(app)
    aushadhi = _as("a@example.com", AUSHADHI_ADMIN)
    body = {"version": 0, "data": MEDICINES}
    assert client.put("/content/medicines", json=body).status_code == 401
    assert client.put("/content/medicines", json=body, headers=_as("p@example.com")).status_code == 403
    assert client.put("/content/medicines", json=body, headers=_as("s@example.com", SADHU_PRATINIDHI)).status_code == 403
    # The Aushadhi admin keeps the medicine list, and nothing else
    assert client.put("/content/medicines", json=body, headers=aushadhi).status_code == 200
    assert client.put("/content/quotes", json={"version": 0, "data": {"items": [{"text": "x"}]}}, headers=aushadhi).status_code == 403


def test_a_save_shows_on_the_timeline(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    client.put("/content/categories", json={"version": 0, "data": {"items": [{"key": "medicine", "title": "औषधि"}]}}, headers=admin)
    [entry] = client.get("/admin/activity", headers=admin).json()["items"]
    assert (entry["kind"], entry["list"], entry["actor"]) == ("content.updated", "categories", "admin@example.com")
    aushadhi = _as("a@example.com", AUSHADHI_ADMIN)
    assert [e["kind"] for e in client.get("/admin/activity", headers=aushadhi).json()["items"]] == ["content.updated"]


def test_deleting_an_account_keeps_the_lists_but_not_the_editors_email(aws):
    client = TestClient(app)
    admin = _as("admin@example.com", PLATFORM_ADMIN)
    client.put("/content/medicines", json={"version": 0, "data": MEDICINES}, headers=admin)
    client.delete("/account", headers=admin)
    item = get_table().get_item(Key={"PK": "CONTENT", "SK": "medicines"})["Item"]
    assert "updated_by" not in item and item["version"] == 1
