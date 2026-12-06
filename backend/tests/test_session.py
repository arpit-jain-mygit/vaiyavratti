# Tests for sign-in sessions: the token from a correct code opens a session until logout or expiry.
import re
import time

import pytest
from fastapi.testclient import TestClient

from app.db import get_table
from app.main import app
from app.mailer import get_mailer
from app.session import _key


class FakeMailer:
    def __init__(self):
        self.sent = []

    def send(self, to, subject, body):
        self.sent.append(body)

    def last_code(self):
        return re.search(r"\b(\d{6})\b", self.sent[-1]).group(1)


@pytest.fixture
def client(aws):
    fake = FakeMailer()
    app.dependency_overrides[get_mailer] = lambda: fake
    yield TestClient(app), fake
    app.dependency_overrides.clear()


def _sign_in(client, fake, email="ravi@example.com"):
    client.post("/auth/otp/request", json={"email": email})
    res = client.post("/auth/otp/verify", json={"email": email, "code": fake.last_code()})
    assert res.status_code == 200
    return res.json()["token"]


def _bearer(token):
    return {"Authorization": f"Bearer {token}"}


def test_correct_code_gives_a_token(client):
    c, fake = client
    token = _sign_in(c, fake)
    assert len(token) > 30


def test_token_opens_the_session(client):
    c, fake = client
    token = _sign_in(c, fake, "Ravi@Example.com")
    res = c.get("/auth/session", headers=_bearer(token))
    assert res.status_code == 200
    assert res.json() == {"email": "ravi@example.com", "role": None}


def test_no_token_or_wrong_token_is_not_signed_in(client):
    c, fake = client
    _sign_in(c, fake)
    assert c.get("/auth/session").status_code == 401
    assert c.get("/auth/session", headers=_bearer("not-a-real-token")).status_code == 401


def test_logout_ends_the_session(client):
    c, fake = client
    token = _sign_in(c, fake)
    assert c.post("/auth/logout", headers=_bearer(token)).status_code == 200
    assert c.get("/auth/session", headers=_bearer(token)).status_code == 401


def test_expired_session_is_rejected(client):
    c, fake = client
    token = _sign_in(c, fake)
    get_table().update_item(
        Key=_key(token),
        UpdateExpression="SET expires_at = :past",
        ExpressionAttributeValues={":past": int(time.time()) - 1},
    )
    assert c.get("/auth/session", headers=_bearer(token)).status_code == 401


def test_only_a_hash_of_the_token_is_stored(client):
    c, fake = client
    token = _sign_in(c, fake)
    stored = repr(get_table().scan()["Items"])
    assert token not in stored


def test_a_session_needs_a_correct_code_first(client):
    c, fake = client
    c.post("/auth/otp/request", json={"email": "ravi@example.com"})
    res = c.post("/auth/otp/verify", json={"email": "ravi@example.com", "code": "000000"})
    assert res.status_code == 401
    assert "token" not in res.json()
