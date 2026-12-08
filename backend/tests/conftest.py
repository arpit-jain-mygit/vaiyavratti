"""Shared test setup: an in-memory DynamoDB (moto) with the app table created."""
import os

import pytest
from moto import mock_aws

# Test values so no real AWS call is ever made
os.environ.setdefault("AWS_ACCESS_KEY_ID", "testing")
os.environ.setdefault("AWS_SECRET_ACCESS_KEY", "testing")
os.environ.setdefault("AWS_DEFAULT_REGION", "ap-south-1")
# Login codes are hashed with this key. A test value only; real runs read OTP_SECRET.
os.environ.setdefault("OTP_SECRET", "test-only-otp-secret")


@pytest.fixture
def aws():
    with mock_aws():
        from app.db import create_table_if_missing

        create_table_if_missing()
        yield


@pytest.fixture
def signed_in(aws):
    # Headers for a signed-in person with no role. Needed to read the request list.
    from app.session import create_session

    return {"Authorization": f"Bearer {create_session('viewer@example.com')}"}
