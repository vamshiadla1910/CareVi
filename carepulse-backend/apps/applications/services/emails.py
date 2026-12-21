"""Emails about an application. Each attempt writes one EmailNotificationLog row, sent or failed."""
import logging

from django.conf import settings

from apps.authentication.services import NEW_ACCOUNT_SUBJECT, send_password_email
from apps.notifications.services import send_email

from .. import messages
from ..models import DeliveryStatus, EmailNotificationLog, EmailType

logger = logging.getLogger("carepulse")


def _send_logged(*, application, email_type, subject, send, nurse=None):
    """Run send() and log the outcome. Returns True if the mail server accepted the email."""
    status, error = DeliveryStatus.SENT, ""
    try:
        send()
    except Exception as exc:  # noqa: BLE001 - logged and reported to the admin; never crashes the request
        logger.exception("Application email could not be sent (%s)", email_type)
        status, error = DeliveryStatus.FAILED, f"{type(exc).__name__}: {exc}"[:500]
    EmailNotificationLog.objects.create(
        application=application, nurse=nurse, email=application.email, subject=subject,
        email_type=email_type, delivery_status=status, error_message=error,
    )
    return status == DeliveryStatus.SENT


def send_template(application, email_type, **values):
    """Send one of the emails in messages.EMAILS."""
    subject, body = messages.EMAILS[email_type]
    text = body.format(name=application.full_name, **values)
    return _send_logged(application=application, email_type=email_type, subject=subject,
                        send=lambda: send_email(to=application.email, subject=subject, body=text))


def send_account_email(application, user):
    """The set-password email, with the staff ID and sign-in steps added."""
    profile = user.nurse_profile
    details = messages.ACCOUNT_DETAILS.format(nurse_id=profile.nurse_id, email=user.email,
                                              site=settings.FRONTEND_URL)
    return _send_logged(
        application=application, nurse=profile, email_type=EmailType.ACCOUNT_CREATION,
        subject=NEW_ACCOUNT_SUBJECT,
        send=lambda: send_password_email(user, new_account=True, intro=messages.ACCOUNT_INTRO, details=details),
    )
