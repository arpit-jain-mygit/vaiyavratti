# Tests for cancelling: the sender may cancel their own request while it is still at "review".
from fastapi.testclient import TestClient

from app.main import app
from app.roles import AUSHADHI_ADMIN, set_role
from app.session import create_session


def _body(id_: str) -> dict:
    return {"id": id_, "sadhu": "आचार्य श्री", "med": "त्रिफला चूर्ण", "sent": "6 दिसंबर"}


def _signed_in_as(email: str, role: str | None = None) -> dict:
    if role:
        set_role(email, role)
    return {"Authorization": f"Bearer {create_session(email)}"}


def test_the_sender_can_cancel_while_it_is_checked(aws, signed_in):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-C1"), headers=signed_in)
    response = client.post("/requests/SS-C1/cancel", headers=signed_in)
    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"
    assert "owner" not in response.json()
    assert client.get("/requests", headers=signed_in).json()["items"][0]["status"] == "cancelled"


def test_cancelling_twice_is_refused(aws, signed_in):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-C2"), headers=signed_in)
    client.post("/requests/SS-C2/cancel", headers=signed_in)
    assert client.post("/requests/SS-C2/cancel", headers=signed_in).status_code == 409


def test_an_arranged_request_cannot_be_cancelled(aws, signed_in):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-C3"), headers=signed_in)
    admin = _signed_in_as("aushadhi@example.com", AUSHADHI_ADMIN)
    client.patch("/requests/SS-C3/status", json={"status": "arranged"}, headers=admin)
    assert client.post("/requests/SS-C3/cancel", headers=signed_in).status_code == 409
    assert client.get("/requests", headers=signed_in).json()["items"][0]["status"] == "arranged"


def test_someone_else_cannot_cancel_it(aws, signed_in):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-C4"), headers=signed_in)
    for other in (_signed_in_as("other@example.com"), _signed_in_as("aushadhi2@example.com", AUSHADHI_ADMIN)):
        assert client.post("/requests/SS-C4/cancel", headers=other).status_code == 404
    assert client.get("/requests", headers=signed_in).json()["items"][0]["status"] == "review"


def test_cancel_needs_sign_in_and_a_real_request(aws, signed_in):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-C5"), headers=signed_in)
    assert client.post("/requests/SS-C5/cancel").status_code == 401
    assert client.post("/requests/SS-NOPE/cancel", headers=signed_in).status_code == 404


def test_admins_cannot_move_a_cancelled_request_on(aws, signed_in):
    client = TestClient(app)
    client.post("/requests", json=_body("SS-C6"), headers=signed_in)
    client.post("/requests/SS-C6/cancel", headers=signed_in)
    admin = _signed_in_as("aushadhi3@example.com", AUSHADHI_ADMIN)
    assert client.patch("/requests/SS-C6/status", json={"status": "arranged"}, headers=admin).status_code == 409
    assert client.get("/requests", headers=signed_in).json()["items"][0]["status"] == "cancelled"
