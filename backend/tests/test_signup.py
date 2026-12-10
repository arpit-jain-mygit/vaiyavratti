from fastapi.testclient import TestClient

from app.main import app
from app.roles import set_role
from app.session import create_session

BODY = {"name": "रमेश", "city": "हैदराबाद", "country": "भारत", "mobile": "+919000000000", "gender": "male", "email": "New@Example.com"}
DETAILS = {k: v for k, v in BODY.items() if k != "email"}


def test_a_new_person_joins_without_a_code_and_is_signed_in(aws):
    client = TestClient(app)
    res = client.post("/volunteers/signup", json=BODY)
    assert res.status_code == 201
    signed_in = {"Authorization": f"Bearer {res.json()['token']}"}
    assert client.get("/auth/session", headers=signed_in).json() == {"email": "new@example.com", "role": None}
    assert client.get("/volunteers/me", headers=signed_in).json() == {"registration": DETAILS}


def test_an_email_that_already_joined_must_log_in(aws):
    client = TestClient(app)
    assert client.post("/volunteers/signup", json=BODY).status_code == 201
    again = client.post("/volunteers/signup", json={**BODY, "email": "new@example.com", "name": "कोई और"})
    assert again.status_code == 409


def test_nobody_can_sign_up_as_an_admin_or_someone_who_logged_in(aws):
    client = TestClient(app)
    set_role("boss@example.com", "platform_admin")
    assert client.post("/volunteers/signup", json={**BODY, "email": "boss@example.com"}).status_code == 409
    create_session("old@example.com")
    assert client.post("/volunteers/signup", json={**BODY, "email": "old@example.com"}).status_code == 409


def test_sign_up_checks_the_details(aws):
    client = TestClient(app)
    assert client.post("/volunteers/signup", json={**BODY, "email": "not an email"}).status_code == 422
    assert client.post("/volunteers/signup", json={**BODY, "mobile": "call me"}).status_code == 422
    assert client.post("/volunteers/signup", json={**BODY, "name": ""}).status_code == 422
