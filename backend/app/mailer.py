"""Sending email. Login codes go out through Gmail SMTP.

Two senders:
- SmtpMailer: sends through Gmail (smtp.gmail.com, port 587, STARTTLS).
- LogMailer: prints the email to the console. For local development only.

Which one is used comes from MAIL_MODE (see config.py). Tests replace it with a fake.
"""
import logging
import smtplib
from email.message import EmailMessage
from typing import Protocol

from app.config import settings

logger = logging.getLogger("mailer")

SMTP_HOST = "smtp.gmail.com"
SMTP_PORT = 587


class Mailer(Protocol):
    def send(self, to: str, subject: str, body: str) -> None: ...


class SmtpMailer:
    def __init__(self, user: str, app_password: str):
        self.user = user
        self.app_password = app_password

    def send(self, to: str, subject: str, body: str) -> None:
        if not self.user or not self.app_password:
            raise RuntimeError("Gmail is not configured (GMAIL_USER / GMAIL_APP_PASSWORD)")
        message = EmailMessage()
        message["From"] = self.user
        message["To"] = to
        message["Subject"] = subject
        message.set_content(body)
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15) as smtp:
            smtp.starttls()
            smtp.login(self.user, self.app_password)
            smtp.send_message(message)


class LogMailer:
    def send(self, to: str, subject: str, body: str) -> None:
        # Printed, not sent. Only used when MAIL_MODE=log.
        logger.warning("EMAIL to=%s subject=%s\n%s", to, subject, body)


def get_mailer() -> Mailer:
    if settings.mail_mode == "log":
        return LogMailer()
    return SmtpMailer(settings.gmail_user, settings.gmail_app_password)
