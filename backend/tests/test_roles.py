# Tests for roles: stored per person, returned at sign-in, and only known roles accepted.
import re

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.mailer import get_mailer
from app.roles import AUSHADHI_ADMIN, PLATFORM_ADMIN, get_role, set_role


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


def test_a_new_person_has_no_role(aws):
    assert get_role("ravi@example.com") is None


def test_set_and_read_a_role(aws):
    set_role("Ravi@Example.com", PLATFORM_ADMIN)
    assert get_role("ravi@example.com") == PLATFORM_ADMIN


def test_changing_a_role_replaces_it(aws):
    set_role("ravi@example.com", PLATFORM_ADMIN)
    set_role("ravi@example.com", AUSHADHI_ADMIN)
    assert get_role("ravi@example.com") == AUSHADHI_ADMIN


def test_unknown_role_is_refused(aws):
    with pytest.raises(ValueError):
        set_role("ravi@example.com", "superuser")
    assert get_role("ravi@example.com") is None


def test_session_returns_the_role(client):
    c, fake = client
    set_role("ravi@example.com", AUSHADHI_ADMIN)
    c.post("/auth/otp/request", json={"email": "ravi@example.com"})
    token = c.post("/auth/otp/verify", json={"email": "ravi@example.com", "code": fake.last_code()}).json()["token"]
    body = c.get("/auth/session", headers={"Authorization": f"Bearer {token}"}).json()
    assert body == {"email": "ravi@example.com", "role": AUSHADHI_ADMIN}


def test_session_role_is_none_when_not_set(client):
    c, fake = client
    c.post("/auth/otp/request", json={"email": "meena@example.com"})
    token = c.post("/auth/otp/verify", json={"email": "meena@example.com", "code": fake.last_code()}).json()["token"]
    body = c.get("/auth/session", headers={"Authorization": f"Bearer {token}"}).json()
    assert body == {"email": "meena@example.com", "role": None}
