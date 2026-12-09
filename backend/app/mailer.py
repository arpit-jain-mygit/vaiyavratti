"""Sending email. Login codes go out through Amazon SES, to any email address.

Two senders:
- SesMailer: sends through Amazon SES (sesv2) in AWS_REGION, from SES_FROM_EMAIL.
- LogMailer: prints the email to the console. For local development only.
- BothMailer: sends through SES and also prints it to the log (MAIL_MODE=both, used on dev).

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


class BothMailer(Mailer):
    # Sends by SES, then also logs the email, so a dev tester can read the code in the log if needed
    def __init__(self, sender: str, region: str):
        self.ses = SesMailer(sender, region)
        self.log = LogMailer()

    def send(self, to: str, subject: str, body: str) -> None:
        self.ses.send(to, subject, body)
        self.log.send(to, subject, body)


def get_mailer() -> Mailer:
    if settings.mail_mode == "log":
        return LogMailer()
    if settings.mail_mode == "both":
        return BothMailer(settings.ses_from_email, settings.region)
    return SesMailer(settings.ses_from_email, settings.region)
