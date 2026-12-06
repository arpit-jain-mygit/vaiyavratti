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
    # How login codes are sent: "smtp" (Gmail) for real use, "log" to print them (local development)
    mail_mode: str = os.getenv("MAIL_MODE", "smtp")
    # Gmail account and its app password (from SSM Parameter Store in AWS, never committed)
    gmail_user: str = os.getenv("GMAIL_USER", "")
    gmail_app_password: str = os.getenv("GMAIL_APP_PASSWORD", "")
    # Secret key used to hash login codes. Required before any code can be issued.
    otp_secret: str = os.getenv("OTP_SECRET", "")


settings = Settings()
