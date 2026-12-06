"""Settings read from environment variables.

Local development: set DYNAMODB_ENDPOINT=http://localhost:8000 to use DynamoDB Local.
Deployed (AWS): leave DYNAMODB_ENDPOINT empty, the app uses the real DynamoDB in AWS_REGION.
"""
import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    # Name of the single DynamoDB table this app uses
    table_name: str = os.getenv("TABLE_NAME", "vaiyavratti")
    # AWS region for DynamoDB
    region: str = os.getenv("AWS_REGION", "ap-south-1")
    # Empty means "real AWS"; set to a URL for DynamoDB Local or tests
    dynamodb_endpoint: str | None = os.getenv("DYNAMODB_ENDPOINT") or None


settings = Settings()
