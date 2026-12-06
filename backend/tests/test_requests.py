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


def test_list_is_empty_at_first(aws):
    client = TestClient(app)
    response = client.get("/requests")
    assert response.status_code == 200
    assert response.json() == {"items": []}


def test_create_then_list_returns_it(aws):
    client = TestClient(app)
    created = client.post("/requests", json=_body("SS-2026-1111"))
    assert created.status_code == 201
    assert created.json()["id"] == "SS-2026-1111"
    assert "PK" not in created.json()

    items = client.get("/requests").json()["items"]
    assert [i["id"] for i in items] == ["SS-2026-1111"]
    assert items[0]["med"] == "त्रिफला चूर्ण, 200 gms"


def test_list_is_newest_first_and_keeps_every_request(aws):
    client = TestClient(app)
    for n in range(6):
        client.post("/requests", json=_body(f"SS-2026-{n:04d}"))

    ids = [i["id"] for i in client.get("/requests").json()["items"]]
    assert ids == [f"SS-2026-{n:04d}" for n in reversed(range(6))]


def test_rejects_missing_required_fields(aws):
    client = TestClient(app)
    bad = _body("SS-2026-2222")
    del bad["med"]
    assert client.post("/requests", json=bad).status_code == 422
