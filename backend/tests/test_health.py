from fastapi.testclient import TestClient

from app.main import app


def test_health_reports_ok_with_table(aws):
    client = TestClient(app)
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["db"] == "ok"


def test_create_table_is_idempotent(aws):
    from app.db import create_table_if_missing

    create_table_if_missing()
    create_table_if_missing()
