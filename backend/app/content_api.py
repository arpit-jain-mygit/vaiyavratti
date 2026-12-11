"""Lists the admins edit, which the app shows to everyone: medicines, the sadhu directory,
the seva categories on the home screen, and the quotes in its header.

Anyone may read them. A list nobody has saved yet is missing from the answer, and the app
then shows the copy built into it. Saving replaces the whole list.

Each list has a version. A save names the version it started from, and is refused (409) if
someone else saved in between, so two admins never overwrite each other without knowing.

Who may save: the platform admin saves every list; the Aushadhi admin saves the medicines.

Storage: the single DynamoDB table (see db.py).
  PK = "CONTENT", SK = "<kind>", data = the list as JSON text, version, updated_at, updated_by
"""
import json
from datetime import datetime, timezone
from typing import Annotated, Literal

from botocore.exceptions import ClientError
from fastapi import APIRouter, Header
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, StringConstraints, TypeAdapter, ValidationError, field_validator, model_validator

from app import activity
from app.db import get_table, query_all
from app.roles import AUSHADHI_ADMIN, PLATFORM_ADMIN, get_role
from app.session import email_from_header

router = APIRouter(prefix="/content", tags=["content"])

PARTITION = "CONTENT"

# Text that is trimmed and has to say something
def _text(max_length: int, min_length: int = 1):
    return Annotated[str, StringConstraints(strip_whitespace=True, min_length=min_length, max_length=max_length)]


def _no_repeats(values: list[str], what: str) -> list[str]:
    if len(set(values)) != len(values):
        raise ValueError(f"The same {what} is in the list twice.")
    return values


class Medicines(BaseModel):
    medicines: list[_text(100)] = Field(min_length=1, max_length=100)
    quantities: list[_text(30)] = Field(min_length=1, max_length=20)
    defaultPlace: _text(300, 0) = ""

    @field_validator("medicines")
    @classmethod
    def _medicines_once(cls, value):
        return _no_repeats(value, "medicine")

    @field_validator("quantities")
    @classmethod
    def _quantities_once(cls, value):
        return _no_repeats(value, "quantity")


class CategoryText(BaseModel):
    # The icon and colours of each kind stay in the app; only the words change
    key: Literal["ahar_vihar", "medicine", "shastra", "other"]
    title: _text(60)
    subtitle: _text(100, 0) = ""


class Quote(BaseModel):
    text: _text(200)
    meaning: _text(300, 0) = ""


class Contact(BaseModel):
    name: _text(200)
    phone: Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^\+?[0-9]{10,15}$")]


class Sadhu(BaseModel):
    id: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=40, pattern=r"^[A-Za-z0-9_-]+$")]
    name: _text(200)
    kind: Literal["sadhu", "sadhvi"]
    # Empty when not known yet
    city: _text(100, 0) = ""
    travelling: bool = False
    contact: Contact | None = None
    # Hidden from the directory, but kept so old links and requests still make sense
    hidden: bool = False


def _unique_keys(items: list, what: str, key: str):
    _no_repeats([getattr(i, key) for i in items], what)
    return items


class Categories(BaseModel):
    items: list[CategoryText] = Field(min_length=1, max_length=4)

    @model_validator(mode="after")
    def _each_kind_once(self):
        _unique_keys(self.items, "kind", "key")
        return self


class Quotes(BaseModel):
    items: list[Quote] = Field(min_length=1, max_length=100)


class Sadhus(BaseModel):
    items: list[Sadhu] = Field(min_length=1, max_length=500)

    @model_validator(mode="after")
    def _each_id_once(self):
        _unique_keys(self.items, "id", "id")
        return self


Kind = Literal["medicines", "categories", "quotes", "sadhus"]
SHAPES: dict[str, type[BaseModel]] = {"medicines": Medicines, "categories": Categories, "quotes": Quotes, "sadhus": Sadhus}
WHO_MAY_SAVE = {
    "medicines": (PLATFORM_ADMIN, AUSHADHI_ADMIN),
    "categories": (PLATFORM_ADMIN,),
    "quotes": (PLATFORM_ADMIN,),
    "sadhus": (PLATFORM_ADMIN,),
}


@router.get("")
def all_content():
    """Every list someone has saved, with its version. Open to everyone; no names of who saved."""
    items = query_all(KeyConditionExpression="PK = :pk", ExpressionAttributeValues={":pk": PARTITION})
    found = {
        i["SK"]: {"data": json.loads(i["data"]), "version": int(i["version"]), "updatedAt": i.get("updated_at", "")}
        for i in items if i["SK"] in SHAPES
    }
    # Short, so an admin's change reaches people within a minute
    return JSONResponse(content=found, headers={"Cache-Control": "public, max-age=60"})


class SaveIn(BaseModel):
    # The version the admin started from; 0 when the list was never saved
    version: int = Field(ge=0)
    data: dict


@router.put("/{kind}")
def save_content(kind: Kind, body: SaveIn, authorization: str | None = Header(default=None)):
    email = email_from_header(authorization)
    if not email:
        return JSONResponse(status_code=401, content={"detail": "Not signed in."})
    if get_role(email) not in WHO_MAY_SAVE[kind]:
        return JSONResponse(status_code=403, content={"detail": "Not allowed for this role."})
    try:
        data = TypeAdapter(SHAPES[kind]).validate_python(body.data).model_dump()
    except ValidationError as exc:
        return JSONResponse(status_code=422, content={"detail": exc.errors(include_url=False, include_context=False, include_input=False)})

    now = datetime.now(timezone.utc).isoformat()
    item = {
        "PK": PARTITION, "SK": kind, "data": json.dumps(data, ensure_ascii=False),
        "version": body.version + 1, "updated_at": now, "updated_by": email,
    }
    condition = (
        {"ConditionExpression": "attribute_not_exists(PK)"} if body.version == 0
        else {"ConditionExpression": "version = :v", "ExpressionAttributeValues": {":v": body.version}}
    )
    try:
        get_table().put_item(Item=item, **condition)
    except ClientError as exc:
        if exc.response["Error"]["Code"] != "ConditionalCheckFailedException":
            raise
        return JSONResponse(status_code=409, content={"detail": "Someone else saved this list in the meantime. Load it again."})
    activity.record("content.updated", activity.CONTENT, email, list=kind)
    return {"data": data, "version": item["version"], "updatedAt": now}


def forget_editor(email: str) -> None:
    """When an account is deleted, the lists it saved stay, but no longer name who saved them."""
    table = get_table()
    for item in query_all(KeyConditionExpression="PK = :pk", ExpressionAttributeValues={":pk": PARTITION}):
        if item.get("updated_by") == email:
            table.update_item(Key={"PK": item["PK"], "SK": item["SK"]}, UpdateExpression="REMOVE updated_by")
