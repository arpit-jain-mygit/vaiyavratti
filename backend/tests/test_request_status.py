# Tests for the request status: every request starts at "review", and only the Aushadhi admin
# (or platform admin) can change it.
from fastapi.testclient import TestClient

from app.main import app
from app.roles import AUSHADHI_ADMIN, PLATFORM_ADMIN, SADHU_PRATINIDHI, set_role
from app.session import create_session


def _body(id_: str) -> dict:
    return {
        "id": id_,
        "sadhu": "आचार्य श्री समयसागर जी महाराज",
        "med": "त्रिफला चूर्ण, 200 gms",
        "place": "DJCHC",
        "name": "रमेश जैन",
        "sent": "6 दिसंबर, सुबह 10:00",
    }


def _signed_in_as(email: str, role: str | None) -> dict:
    if role:
        set_role(email, role)
    token = create_session(email)
    return {"Authorization": f"Bearer {token}"}


def test_a_new_request_starts_at_review(aws, signed_in):
    client = TestClient(app)
    created = client.post("/requests", json=_body("SS-2026-2001"), headers=signed_in)
    assert created.json()["status"] == "review"


def test_an_old_request_without_status_or_owner_is_for_admins_only(aws, signed_in):
    from app.db import get_table

    get_table().put_item(Item={
        "PK": "REQUEST", "SK": "2026-01-01T00:00:00+00:00#SS-OLD",
        "id": "SS-OLD", "sadhu": "s", "med": "m", "place": "", "name": "",
        "sent": "x", "created_at": "2026-01-01T00:00:00+00:00",
    })
    client = TestClient(app)
    admin = _signed_in_as("platform@example.com", PLATFORM_ADMIN)
    items = client.get("/requests", params={"scope": "all"}, headers=admin).json()["items"]
    assert items[0]["status"] == "review"
    assert client.get("/requests", headers=signed_in).json()["items"] == []


def test_aushadhi_admin_can_move_a_request_on(aws, signed_in):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-2026-2002"), headers=signed_in)
    headers = _signed_in_as("aushadhi@example.com", AUSHADHI_ADMIN)

    response = client.patch("/requests/SS-2026-2002/status", json={"status": "arranged"}, headers=headers)
    assert response.status_code == 200
    assert response.json()["status"] == "arranged"

    items = client.get("/requests", headers=signed_in).json()["items"]
    assert items[0]["status"] == "arranged"


def test_platform_admin_can_update_too(aws, signed_in):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-2026-2003"), headers=signed_in)
    headers = _signed_in_as("platform@example.com", PLATFORM_ADMIN)
    response = client.patch("/requests/SS-2026-2003/status", json={"status": "delivered"}, headers=headers)
    assert response.status_code == 200


def test_no_sign_in_is_refused(aws, signed_in):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-2026-2004"), headers=signed_in)
    response = client.patch("/requests/SS-2026-2004/status", json={"status": "arranged"})
    assert response.status_code == 401


def test_other_roles_are_refused(aws, signed_in):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-2026-2005"), headers=signed_in)
    headers = _signed_in_as("pratinidhi@example.com", SADHU_PRATINIDHI)
    response = client.patch("/requests/SS-2026-2005/status", json={"status": "arranged"}, headers=headers)
    assert response.status_code == 403
    assert client.get("/requests", headers=signed_in).json()["items"][0]["status"] == "review"


def test_a_person_with_no_role_is_refused(aws, signed_in):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-2026-2006"), headers=signed_in)
    headers = _signed_in_as("plain@example.com", None)
    response = client.patch("/requests/SS-2026-2006/status", json={"status": "arranged"}, headers=headers)
    assert response.status_code == 403


def test_unknown_status_is_rejected(aws, signed_in):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-2026-2007"), headers=signed_in)
    headers = _signed_in_as("aushadhi2@example.com", AUSHADHI_ADMIN)
    response = client.patch("/requests/SS-2026-2007/status", json={"status": "lost"}, headers=headers)
    assert response.status_code == 422


def test_unknown_request_is_not_found(aws):
    client = TestClient(app)
    headers = _signed_in_as("aushadhi3@example.com", AUSHADHI_ADMIN)
    response = client.patch("/requests/SS-NOPE/status", json={"status": "arranged"}, headers=headers)
    assert response.status_code == 404


def test_browser_may_send_the_status_change_from_the_app(aws):
    # The browser asks first (CORS preflight). PATCH must be allowed, or the status change never reaches the API.
    client = TestClient(app)
    response = client.options(
        "/requests/SS-2026-2008/status",
        headers={
            "Origin": "http://localhost:4200",
            "Access-Control-Request-Method": "PATCH",
            "Access-Control-Request-Headers": "authorization,content-type",
        },
    )
    assert "PATCH" in response.headers.get("access-control-allow-methods", "")
