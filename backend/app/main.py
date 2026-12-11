"""FastAPI entry point for the Vaiyavratti backend."""
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db import get_table
from app.account_api import router as account_router
from app.admin_api import router as admin_router
from app.content_api import router as content_router
from app.auth_api import router as auth_router, session_router
from app.requests_api import router as requests_router
from app.suggestions_api import router as suggestions_router
from app.volunteers_api import router as volunteers_router

app = FastAPI(title="Vaiyavratti API", version="0.1.0")

# Browser origins allowed to call the API. Comma-separated in ALLOWED_ORIGINS.
# Default is the local Angular dev server.
allowed_origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:4200").split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=allowed_origins, allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"], allow_headers=["*"])

app.include_router(requests_router)
app.include_router(auth_router)
app.include_router(session_router)
app.include_router(volunteers_router)
app.include_router(account_router)
app.include_router(suggestions_router)
app.include_router(admin_router)
app.include_router(content_router)


@app.get("/health")
def health():
    """Answers 200 when the app is up. Reports whether DynamoDB is reachable."""
    try:
        get_table().load()
        db_status = "ok"
    except Exception as exc:  # any DB error is reported, not raised
        db_status = f"error: {type(exc).__name__}"
    return {"status": "ok", "table": settings.table_name, "db": db_status}
