from fastapi.testclient import TestClient

from app.main import app
from app.roles import set_role
from app.session import create_session

BODY = {"name": "रमेश", "city": "हैदराबाद", "country": "भारत", "mobile": "+919000000000", "gender": "male"}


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


def test_only_the_platform_admin_lists_volunteers(aws, signed_in):
    client = TestClient(app)
    boss = {"Authorization": f"Bearer {create_session('boss@example.com')}"}
    assert client.get("/volunteers").status_code == 401
    assert client.get("/volunteers", headers=boss).status_code == 403
    set_role("boss@example.com", "aushadhi_admin")
    assert client.get("/volunteers", headers=boss).status_code == 403
    set_role("boss@example.com", "platform_admin")
    assert client.get("/volunteers", headers=boss).json() == {"items": []}


def test_list_is_newest_first_and_keeps_the_joining_date(aws):
    client = TestClient(app)
    set_role("boss@example.com", "platform_admin")
    boss = {"Authorization": f"Bearer {create_session('boss@example.com')}"}
    people = {e: {"Authorization": f"Bearer {create_session(e)}"} for e in ("a@example.com", "b@example.com")}
    for headers in people.values():
        client.put("/volunteers/me", json=BODY, headers=headers)
    before = client.get("/volunteers", headers=boss).json()["items"]
    assert [p["email"] for p in before] == ["b@example.com", "a@example.com"]

    client.put("/volunteers/me", json={**BODY, "city": "भोपाल"}, headers=people["a@example.com"])
    after = client.get("/volunteers", headers=boss).json()["items"]
    assert after == [before[0], {**before[1], "city": "भोपाल"}]


def test_country_is_kept_and_older_registrations_are_in_india(aws, signed_in):
    from app.db import get_table

    client = TestClient(app)
    client.put("/volunteers/me", json={**BODY, "city": "लंदन", "country": "ब्रिटेन", "mobile": "+447700900123"}, headers=signed_in)
    assert client.get("/volunteers/me", headers=signed_in).json()["registration"]["country"] == "ब्रिटेन"

    get_table().put_item(Item={"PK": "VOLUNTEER", "SK": "old@example.com", "name": "पुराने", "city": "सागर",
                               "mobile": "+919000000001", "joined_at": "2026-01-01T00:00:00+00:00"})
    old = {"Authorization": f"Bearer {create_session('old@example.com')}"}
    assert client.get("/volunteers/me", headers=old).json()["registration"]["country"] == "भारत"
    no_country = {k: v for k, v in BODY.items() if k != "country"}
    client.put("/volunteers/me", json=no_country, headers=old)
    assert client.get("/volunteers/me", headers=old).json()["registration"]["country"] == "भारत"


def test_gender_is_kept_when_an_older_app_leaves_it_out(aws, signed_in):
    client = TestClient(app)
    client.put("/volunteers/me", json={**BODY, "gender": "female"}, headers=signed_in)
    no_gender = {k: v for k, v in BODY.items() if k != "gender"}
    saved = client.put("/volunteers/me", json={**no_gender, "city": "भोपाल"}, headers=signed_in).json()["registration"]
    assert (saved["gender"], saved["city"]) == ("female", "भोपाल")
    assert client.get("/volunteers/me", headers=signed_in).json()["registration"]["gender"] == "female"


def test_gender_is_empty_for_people_who_joined_before_and_must_be_male_or_female(aws, signed_in):
    client = TestClient(app)
    no_gender = {k: v for k, v in BODY.items() if k != "gender"}
    client.put("/volunteers/me", json=no_gender, headers=signed_in)
    assert client.get("/volunteers/me", headers=signed_in).json()["registration"]["gender"] == ""
    assert client.put("/volunteers/me", json={**BODY, "gender": "other"}, headers=signed_in).status_code == 422
