"""Notifications: outgoing email.

Sends plain-text email through the SMTP server configured in settings (EMAIL_HOST, EMAIL_PORT,
EMAIL_HOST_USER, EMAIL_HOST_PASSWORD, EMAIL_USE_TLS, DEFAULT_FROM_EMAIL), all read from environment
variables. In development the console backend prints emails in the terminal instead of sending them.

The message body is never logged: it may contain a password reset link.
"""
import logging

from django.conf import settings
from django.core.mail import send_mail

logger = logging.getLogger(__name__)


# Backends that only print or keep emails instead of sending them
NOT_DELIVERING = ("console", "locmem", "filebased", "dummy")


def email_is_delivered():
    """False while emails are only printed in the terminal (development without SMTP settings in .env)."""
    return not any(name in settings.EMAIL_BACKEND for name in NOT_DELIVERING)


def send_email(*, to, subject, body):
    """Send one email to one address. Raises if the mail server refuses it (callers decide what to show)."""
    sent = send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [to], fail_silently=False)
    if sent and email_is_delivered():
        logger.info("Email sent: %s", subject)  # subject only: no address, no body, no link
    return sent
