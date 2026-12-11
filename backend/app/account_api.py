"""Delete an account and everything stored about that person. The app stores require this option.

When a new feature stores something about a person, its delete step belongs here too.
"""
from fastapi import APIRouter, Header
from fastapi.responses import JSONResponse

from app import activity
from app.content_api import forget_editor
from app.otp import forget_code
from app.requests_api import delete_requests_of
from app.roles import remove_role
from app.session import email_from_header, end_all_sessions
from app.volunteers_api import delete_registration

router = APIRouter(prefix="/account", tags=["account"])


@router.delete("")
def delete_account(authorization: str | None = Header(default=None)):
    # The email comes from the session, so nobody can delete someone else's account
    email = email_from_header(authorization)
    if not email:
        return JSONResponse(status_code=401, content={"detail": "Not signed in."})
    delete_requests_of(email)
    delete_registration(email)
    remove_role(email)
    forget_code(email)
    activity.forget_person(email)
    forget_editor(email)
    # Last: if a step above fails, the person is still signed in and can try again
    end_all_sessions(email)
    return {"deleted": True}
