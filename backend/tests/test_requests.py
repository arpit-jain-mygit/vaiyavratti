from fastapi.testclient import TestClient

from app.db import get_table
from app.main import app
from app.roles import AUSHADHI_ADMIN, PLATFORM_ADMIN, SADHU_PRATINIDHI, set_role
from app.session import create_session


def _body(id_: str, med: str = "त्रिफला चूर्ण, 200 gms") -> dict:
    return {
        "id": id_,
        "sadhu": "आचार्य श्री समयसागर जी महाराज",
        "med": med,
        "place": "DJCHC",
        "name": "रमेश जैन",
        "sent": "6 दिसंबर, सुबह 10:00",
    }


def test_list_is_empty_at_first(aws, signed_in):
    client = TestClient(app)
    response = client.get("/requests", headers=signed_in)
    assert response.status_code == 200
    assert response.json() == {"items": [], "nextCursor": None}


def test_create_then_list_returns_it(aws, signed_in):
    client = TestClient(app)
    created = client.post("/requests", json=_body("SS-2026-1111"), headers=signed_in)
    assert created.status_code == 201
    assert created.json()["id"] == "SS-2026-1111"
    assert "PK" not in created.json()

    items = client.get("/requests", headers=signed_in).json()["items"]
    assert [i["id"] for i in items] == ["SS-2026-1111"]
    assert items[0]["med"] == "त्रिफला चूर्ण, 200 gms"


def test_list_is_newest_first_and_keeps_every_request(aws, signed_in):
    client = TestClient(app)
    for n in range(6):
        client.post("/requests", json=_body(f"SS-2026-{n:04d}"), headers=signed_in)

    ids = [i["id"] for i in client.get("/requests", headers=signed_in).json()["items"]]
    assert ids == [f"SS-2026-{n:04d}" for n in reversed(range(6))]


def test_pages_follow_the_cursor_until_the_end(aws, signed_in):
    client = TestClient(app)
    for n in range(5):
        client.post("/requests", json=_body(f"SS-2026-{n:04d}"), headers=signed_in)

    seen = []
    cursor = None
    pages = 0
    while True:
        params = {"limit": 2}
        if cursor:
            params["cursor"] = cursor
        page = client.get("/requests", headers=signed_in, params=params).json()
        seen += [i["id"] for i in page["items"]]
        cursor = page["nextCursor"]
        pages += 1
        if cursor is None:
            break

    # Newest first, every request once, and 3 pages for 5 items at 2 per page
    assert seen == [f"SS-2026-{n:04d}" for n in reversed(range(5))]
    assert pages == 3


def test_last_page_has_no_next_cursor(aws, signed_in):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-2026-0001"), headers=signed_in)
    page = client.get("/requests", headers=signed_in).json()
    assert len(page["items"]) == 1
    assert page["nextCursor"] is None


def test_bad_cursor_is_rejected(aws, signed_in):
    client = TestClient(app)
    assert client.get("/requests", headers=signed_in, params={"cursor": "not-a-cursor!!"}).status_code == 400


def test_page_size_is_limited(aws, signed_in):
    client = TestClient(app)
    assert client.get("/requests", headers=signed_in, params={"limit": 0}).status_code == 422
    assert client.get("/requests", headers=signed_in, params={"limit": 51}).status_code == 422


def test_rejects_missing_required_fields(aws, signed_in):
    client = TestClient(app)
    bad = _body("SS-2026-2222")
    del bad["med"]
    assert client.post("/requests", json=bad, headers=signed_in).status_code == 422


def test_list_needs_a_signed_in_person(aws, signed_in):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-2026-3001"), headers=signed_in)
    # Not signed in, and a made-up token: both refused, so names and places stay private
    assert client.get("/requests").status_code == 401
    assert client.get("/requests", headers={"Authorization": "Bearer made-up"}).status_code == 401


def _headers(email: str, role: str | None = None) -> dict:
    if role:
        set_role(email, role)
    return {"Authorization": f"Bearer {create_session(email)}"}


def _ids(response) -> list[str]:
    assert response.status_code == 200
    return [i["id"] for i in response.json()["items"]]


def test_saving_needs_a_signed_in_person(aws):
    client = TestClient(app)
    assert client.post("/requests", json=_body("SS-1")).status_code == 401
    assert client.post("/requests", json=_body("SS-1"), headers={"Authorization": "Bearer made-up"}).status_code == 401
    admin = _headers("admin@example.com", PLATFORM_ADMIN)
    assert _ids(client.get("/requests", params={"scope": "all"}, headers=admin)) == []


def test_each_person_sees_only_their_own(aws):
    client = TestClient(app)
    a, b = _headers("a@example.com"), _headers("b@example.com")
    client.post("/requests", json=_body("SS-A"), headers=a)
    client.post("/requests", json=_body("SS-B"), headers=b)
    assert _ids(client.get("/requests", headers=a)) == ["SS-A"]
    assert _ids(client.get("/requests", headers=b)) == ["SS-B"]


def test_own_pages_skip_other_people_and_end_cleanly(aws):
    client = TestClient(app)
    a, b = _headers("a@example.com"), _headers("b@example.com")
    for n in range(4):
        client.post("/requests", json=_body(f"SS-A{n}"), headers=a)
        client.post("/requests", json=_body(f"SS-B{n}"), headers=b)

    first = client.get("/requests", params={"limit": 2}, headers=a)
    assert _ids(first) == ["SS-A3", "SS-A2"]
    second = client.get("/requests", params={"limit": 2, "cursor": first.json()["nextCursor"]}, headers=a)
    assert _ids(second) == ["SS-A1", "SS-A0"]
    # An exactly full last page is not followed by an empty one
    assert second.json()["nextCursor"] is None


def test_own_list_reads_every_dynamodb_page(aws, monkeypatch):
    # DynamoDB can stop early and return few or no matches with more to read. Force one item per read.
    client = TestClient(app)
    a, b = _headers("a@example.com"), _headers("b@example.com")
    client.post("/requests", json=_body("SS-A"), headers=a)
    for n in range(3):
        client.post("/requests", json=_body(f"SS-B{n}"), headers=b)

    table = get_table()

    class SmallPages:
        def query(self, **kwargs):
            return table.query(**{**kwargs, "Limit": 1})

    monkeypatch.setattr("app.requests_api.get_table", lambda: SmallPages())
    assert _ids(client.get("/requests", headers=a)) == ["SS-A"]


def test_admins_can_list_everyones(aws):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-A"), headers=_headers("a@example.com"))
    for email, role in (("p@example.com", PLATFORM_ADMIN), ("m@example.com", AUSHADHI_ADMIN)):
        headers = _headers(email, role)
        assert _ids(client.get("/requests", params={"scope": "all"}, headers=headers)) == ["SS-A"]
        # Without scope=all an admin's list is their own too
        assert _ids(client.get("/requests", headers=headers)) == []


def test_other_people_cannot_list_everyones(aws):
    client = TestClient(app)
    assert client.get("/requests", params={"scope": "all"}).status_code == 401
    for headers in (_headers("a@example.com"), _headers("s@example.com", SADHU_PRATINIDHI)):
        assert client.get("/requests", params={"scope": "all"}, headers=headers).status_code == 403


def test_owner_comes_from_the_session_and_stays_private(aws):
    client = TestClient(app)
    a = _headers("a@example.com")
    created = client.post("/requests", json={**_body("SS-A"), "owner": "b@example.com"}, headers=a)
    assert "owner" not in created.json()
    listed = client.get("/requests", headers=a).json()["items"]
    assert [i["id"] for i in listed] == ["SS-A"]
    assert "owner" not in listed[0]


def test_other_kinds_of_request_keep_their_category_and_mobile(aws, signed_in):
    client = TestClient(app)
    body = {**_body("SS-A"), "category": "ahar_vihar", "mobile": "+919000000000"}
    assert client.post("/requests", json=body, headers=signed_in).status_code == 201
    item = client.get("/requests", headers=signed_in).json()["items"][0]
    assert (item["category"], item["mobile"]) == ("ahar_vihar", "+919000000000")


def test_a_request_without_category_is_for_medicine(aws, signed_in):
    # The Angular app does not send these fields
    created = TestClient(app).post("/requests", json=_body("SS-A"), headers=signed_in).json()
    assert (created["category"], created["mobile"]) == ("medicine", "")


def test_unknown_category_and_bad_mobile_are_rejected(aws, signed_in):
    client = TestClient(app)
    for wrong in ({"category": "money"}, {"mobile": "abc"}):
        assert client.post("/requests", json={**_body("SS-A"), **wrong}, headers=signed_in).status_code == 422
