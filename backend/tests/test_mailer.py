# Tests for the Amazon SES sender. SES is mocked with moto, so no real email is sent.
import boto3
import pytest
from moto import mock_aws

from app.mailer import SesMailer

REGION = "ap-south-1"
SENDER = "noreply@example.com"


@mock_aws
def test_sends_to_any_address_from_a_verified_sender():
    boto3.client("ses", region_name=REGION).verify_email_identity(EmailAddress=SENDER)
    mailer = SesMailer(SENDER, REGION)
    # Any recipient works, not only Gmail addresses
    mailer.send("ravi@example.org", "Your Vaiyavratti login code", "Your login code is 123456.")
    mailer.send("someone@company.in", "Your Vaiyavratti login code", "Your login code is 654321.")


@mock_aws
def test_unverified_sender_is_rejected():
    mailer = SesMailer("unverified@example.com", REGION)
    with pytest.raises(Exception):
        mailer.send("ravi@example.org", "Your Vaiyavratti login code", "Your login code is 123456.")


def test_missing_sender_is_reported():
    mailer = SesMailer("", REGION)
    with pytest.raises(RuntimeError, match="SES_FROM_EMAIL"):
        mailer.send("ravi@example.org", "Your Vaiyavratti login code", "Your login code is 123456.")


@mock_aws
def test_both_mode_sends_and_logs(caplog, monkeypatch):
    from types import SimpleNamespace

    from app import mailer as mailer_module

    boto3.client("ses", region_name=REGION).verify_email_identity(EmailAddress=SENDER)
    # Settings are frozen, so the test swaps in a plain object with the values it needs
    fake_settings = SimpleNamespace(mail_mode="both", ses_from_email=SENDER, region=REGION)
    monkeypatch.setattr(mailer_module, "settings", fake_settings)

    sent = []
    original = mailer_module.SesMailer.send
    monkeypatch.setattr(mailer_module.SesMailer, "send", lambda self, *a: (sent.append(a), original(self, *a)))

    with caplog.at_level("WARNING", logger="mailer"):
        mailer_module.get_mailer().send("ravi@example.org", "Your Vaiyavratti login code", "Your login code is 123456.")

    assert sent, "the email is sent through SES"
    assert "123456" in caplog.text, "and the code is also in the log"
