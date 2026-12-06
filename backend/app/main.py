"""FastAPI entry point for the Vaiyavratti backend."""
from fastapi import FastAPI

from app.config import settings
from app.db import get_table

app = FastAPI(title="Vaiyavratti API", version="0.1.0")


@app.get("/health")
def health():
    """Answers 200 when the app is up. Reports whether DynamoDB is reachable."""
    try:
        get_table().load()
        db_status = "ok"
    except Exception as exc:  # any DB error is reported, not raised
        db_status = f"error: {type(exc).__name__}"
    return {"status": "ok", "table": settings.table_name, "db": db_status}
