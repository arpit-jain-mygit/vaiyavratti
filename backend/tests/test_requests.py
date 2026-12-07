from fastapi.testclient import TestClient

from app.main import app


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
    created = client.post("/requests", json=_body("SS-2026-1111"))
    assert created.status_code == 201
    assert created.json()["id"] == "SS-2026-1111"
    assert "PK" not in created.json()

    items = client.get("/requests", headers=signed_in).json()["items"]
    assert [i["id"] for i in items] == ["SS-2026-1111"]
    assert items[0]["med"] == "त्रिफला चूर्ण, 200 gms"


def test_list_is_newest_first_and_keeps_every_request(aws, signed_in):
    client = TestClient(app)
    for n in range(6):
        client.post("/requests", json=_body(f"SS-2026-{n:04d}"))

    ids = [i["id"] for i in client.get("/requests", headers=signed_in).json()["items"]]
    assert ids == [f"SS-2026-{n:04d}" for n in reversed(range(6))]


def test_pages_follow_the_cursor_until_the_end(aws, signed_in):
    client = TestClient(app)
    for n in range(5):
        client.post("/requests", json=_body(f"SS-2026-{n:04d}"))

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
    client.post("/requests", json=_body("SS-2026-0001"))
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


def test_rejects_missing_required_fields(aws):
    client = TestClient(app)
    bad = _body("SS-2026-2222")
    del bad["med"]
    assert client.post("/requests", json=bad).status_code == 422


def test_list_needs_a_signed_in_person(aws):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-2026-3001"))
    # Not signed in, and a made-up token: both refused, so names and places stay private
    assert client.get("/requests").status_code == 401
    assert client.get("/requests", headers={"Authorization": "Bearer made-up"}).status_code == 401
