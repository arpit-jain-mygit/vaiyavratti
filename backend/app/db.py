"""DynamoDB access. One table, keyed by PK and SK (single-table design)."""
import boto3

from app.config import settings


def get_resource():
    # A new boto3 resource per call keeps tests isolated (moto needs this)
    return boto3.resource(
        "dynamodb",
        region_name=settings.region,
        endpoint_url=settings.dynamodb_endpoint,
    )


def get_table():
    return get_resource().Table(settings.table_name)


def query_all(**kwargs) -> list[dict]:
    """Every item a query matches, read page by page."""
    items: list[dict] = []
    while True:
        result = get_table().query(**kwargs)
        items += result.get("Items", [])
        if not result.get("LastEvaluatedKey"):
            return items
        kwargs["ExclusiveStartKey"] = result["LastEvaluatedKey"]


def create_table_if_missing():
    """Create the table for local runs. Safe to call more than once."""
    dynamodb = get_resource()
    existing = [t.name for t in dynamodb.tables.all()]
    if settings.table_name in existing:
        return dynamodb.Table(settings.table_name)
    return dynamodb.create_table(
        TableName=settings.table_name,
        KeySchema=[
            {"AttributeName": "PK", "KeyType": "HASH"},
            {"AttributeName": "SK", "KeyType": "RANGE"},
        ],
        AttributeDefinitions=[
            {"AttributeName": "PK", "AttributeType": "S"},
            {"AttributeName": "SK", "AttributeType": "S"},
        ],
        BillingMode="PAY_PER_REQUEST",
    )
