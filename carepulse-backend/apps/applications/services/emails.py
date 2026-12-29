"""Emails about an application: writing them, previewing them, and sending them.

The preview and the real email are written by the same functions, so the admin sees exactly what is sent.
Each sending attempt writes one EmailNotificationLog row, sent or failed.
"""
import logging

from django.conf import settings

from apps.authentication.services import NEW_ACCOUNT_SUBJECT, password_email_body, send_password_email
from apps.common.rules import ensure
from apps.notifications.services import email_is_delivered, send_email
from apps.nurses.models import account_email

from .. import messages
from ..models import ApplicationStatus as S
from ..models import DeliveryStatus, EmailNotificationLog, EmailType, NurseApplication
from ..transitions import check_transition

logger = logging.getLogger("carepulse")


# ---- writing

def _write(application, email_type, **values):
    """(subject, body) of one of the emails in messages.EMAILS."""
    subject, body, any_job = messages.EMAILS[email_type]
    return subject, body.format(name=application.full_name, job=application.job_title or any_job, **values)


def _account_details(nurse_id, email):
    return messages.ACCOUNT_DETAILS.format(nurse_id=nurse_id, email=email, site=settings.FRONTEND_URL)


def _write_account_preview(application):
    """The link and staff ID do not exist until the account is created, so the preview marks their place."""
    return NEW_ACCOUNT_SUBJECT, password_email_body(
        application.full_name, messages.PREVIEW_LINK, new_account=True, intro=messages.ACCOUNT_INTRO,
        details=_account_details(messages.PREVIEW_NURSE_ID, application.email),
    )


# ---- previewing: requested status -> the email that goes out with it

PREVIEWS = {
    S.SHORTLISTED: lambda application: _write(application, EmailType.SHORTLISTED),
    S.REJECTED: lambda application: _write(application, EmailType.REJECTION, reason=messages.REASON_SLOT),
    S.APPROVED: _write_account_preview,
}


def preview_email(*, application_id, new_status):
    """The email an admin is about to send. Nothing is saved or sent."""
    application = NurseApplication.objects.filter(pk=application_id, is_manual=False).first()
    ensure(application, messages.NOT_FOUND)
    check_transition(application.status, new_status)
    subject, body = PREVIEWS[new_status](application)
    return {"to": application.email, "candidateName": application.full_name, "subject": subject, "body": body,
            "reasonSlot": messages.REASON_SLOT, "delivered": email_is_delivered()}


# ---- sending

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
    subject, body = _write(application, email_type, **values)
    return _send_logged(application=application, email_type=email_type, subject=subject,
                        send=lambda: send_email(to=application.email, subject=subject, body=body))


def send_account_email(application, user):
    """The set-password email, with the staff ID and sign-in steps added."""
    details = _account_details(application.nurse_id, account_email(user))
    return _send_logged(
        application=application, nurse=user, email_type=EmailType.ACCOUNT_CREATION,
        subject=NEW_ACCOUNT_SUBJECT,
        send=lambda: send_password_email(user, new_account=True, intro=messages.ACCOUNT_INTRO, details=details),
    )
