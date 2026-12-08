"""Sending email. Login codes go out through Amazon SES, to any email address.

Two senders:
- SesMailer: sends through Amazon SES (sesv2) in AWS_REGION, from SES_FROM_EMAIL.
- LogMailer: prints the email to the console. For local development only.

Which one is used comes from MAIL_MODE (see config.py). Tests replace it with a fake.
"""
import logging

import boto3

from app.config import settings

logger = logging.getLogger("mailer")


class Mailer:
    def send(self, to: str, subject: str, body: str) -> None: ...


class SesMailer(Mailer):
    def __init__(self, sender: str, region: str):
        self.sender = sender
        self.region = region

    def send(self, to: str, subject: str, body: str) -> None:
        if not self.sender:
            raise RuntimeError("SES sender is not configured (SES_FROM_EMAIL)")
        client = boto3.client("sesv2", region_name=self.region)
        client.send_email(
            FromEmailAddress=self.sender,
            Destination={"ToAddresses": [to]},
            Content={
                "Simple": {
                    "Subject": {"Data": subject, "Charset": "UTF-8"},
                    "Body": {"Text": {"Data": body, "Charset": "UTF-8"}},
                }
            },
        )


class LogMailer(Mailer):
    def send(self, to: str, subject: str, body: str) -> None:
        # Printed, not sent. Only used when MAIL_MODE=log.
        logger.warning("EMAIL to=%s subject=%s\n%s", to, subject, body)


def get_mailer() -> Mailer:
    if settings.mail_mode == "log":
        return LogMailer()
    return SesMailer(settings.ses_from_email, settings.region)
