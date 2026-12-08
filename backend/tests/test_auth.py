import re

import pytest
from fastapi.testclient import TestClient

from app.auth_api import router  # noqa: F401  (makes sure the routes are registered)
from app.db import get_table
from app.main import app
from app.mailer import get_mailer
from app.otp import _key


class FakeMailer:
    """Records emails instead of sending them."""

    def __init__(self):
        self.sent = []

    def send(self, to, subject, body):
        self.sent.append({"to": to, "subject": subject, "body": body})

    def last_code(self):
        return re.search(r"\b(\d{6})\b", self.sent[-1]["body"]).group(1)


@pytest.fixture
def mailer(aws):
    fake = FakeMailer()
    app.dependency_overrides[get_mailer] = lambda: fake
    yield fake
    app.dependency_overrides.clear()


def _request(client, email="ravi@example.com"):
    return client.post("/auth/otp/request", json={"email": email})


def _verify(client, email, code):
    return client.post("/auth/otp/verify", json={"email": email, "code": code})


def test_request_sends_a_six_digit_code(mailer):
    client = TestClient(app)
    response = _request(client)
    assert response.status_code == 202
    assert response.json() == {"sent": True}
    assert len(mailer.sent) == 1
    assert mailer.sent[0]["to"] == "ravi@example.com"
    assert re.fullmatch(r"\d{6}", mailer.last_code())


def test_right_code_verifies(mailer):
    client = TestClient(app)
    _request(client)
    response = _verify(client, "ravi@example.com", mailer.last_code())
    assert response.status_code == 200
    body = response.json()
    assert body["verified"] is True
    assert isinstance(body["token"], str) and len(body["token"]) > 30


def test_code_can_be_used_only_once(mailer):
    client = TestClient(app)
    _request(client)
    code = mailer.last_code()
    assert _verify(client, "ravi@example.com", code).status_code == 200
    assert _verify(client, "ravi@example.com", code).status_code == 401


def test_wrong_code_is_refused(mailer):
    client = TestClient(app)
    _request(client)
    wrong = "000000" if mailer.last_code() != "000000" else "111111"
    assert _verify(client, "ravi@example.com", wrong).status_code == 401


def test_locks_after_five_wrong_tries_even_with_right_code(mailer):
    client = TestClient(app)
    _request(client)
    right = mailer.last_code()
    wrong = "000000" if right != "000000" else "111111"
    for _ in range(5):
        assert _verify(client, "ravi@example.com", wrong).status_code == 401
    assert _verify(client, "ravi@example.com", right).status_code == 423


def test_expired_code_is_refused(mailer):
    client = TestClient(app)
    _request(client)
    get_table().update_item(
        Key=_key("ravi@example.com"),
        UpdateExpression="SET expires_at = :past",
        ExpressionAttributeValues={":past": 1},
    )
    response = _verify(client, "ravi@example.com", mailer.last_code())
    assert response.status_code == 401


def test_second_request_within_a_minute_is_refused(mailer):
    client = TestClient(app)
    assert _request(client).status_code == 202
    assert _request(client).status_code == 429
    assert len(mailer.sent) == 1


def test_email_is_not_case_sensitive(mailer):
    client = TestClient(app)
    _request(client, email="Ravi@Example.com")
    assert mailer.sent[0]["to"] == "ravi@example.com"
    assert _verify(client, "RAVI@example.com", mailer.last_code()).status_code == 200


def test_code_is_stored_only_as_a_hash(mailer):
    client = TestClient(app)
    _request(client)
    item = get_table().get_item(Key=_key("ravi@example.com"))["Item"]
    assert mailer.last_code() not in str(item)
    assert len(item["code_hash"]) == 64  # SHA-256 hex


def test_code_must_be_six_digits(mailer):
    client = TestClient(app)
    _request(client)
    assert _verify(client, "ravi@example.com", "12345").status_code == 422
    assert _verify(client, "ravi@example.com", "abcdef").status_code == 422


def test_bad_email_is_rejected(mailer):
    client = TestClient(app)
    assert _request(client, email="not-an-email").status_code == 422
