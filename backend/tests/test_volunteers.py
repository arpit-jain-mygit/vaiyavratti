from fastapi.testclient import TestClient

from app.main import app
from app.session import create_session

BODY = {"name": "रमेश", "city": "हैदराबाद", "mobile": "+919000000000"}


def test_join_then_read_and_change_it(aws, signed_in):
    client = TestClient(app)
    assert client.get("/volunteers/me", headers=signed_in).json() == {"registration": None}
    assert client.put("/volunteers/me", json=BODY, headers=signed_in).status_code == 200
    client.put("/volunteers/me", json={**BODY, "city": "भोपाल"}, headers=signed_in)
    assert client.get("/volunteers/me", headers=signed_in).json()["registration"] == {**BODY, "city": "भोपाल"}


def test_a_person_sees_only_their_own_registration(aws, signed_in):
    client = TestClient(app)
    client.put("/volunteers/me", json=BODY, headers=signed_in)
    other = {"Authorization": f"Bearer {create_session('other@example.com')}"}
    assert client.get("/volunteers/me", headers=other).json() == {"registration": None}


def test_join_needs_sign_in_and_a_real_number(aws, signed_in):
    client = TestClient(app)
    assert client.get("/volunteers/me").status_code == 401
    assert client.put("/volunteers/me", json=BODY).status_code == 401
    assert client.put("/volunteers/me", json={**BODY, "mobile": "call me"}, headers=signed_in).status_code == 422
