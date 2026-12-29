"""Steps 3-4: an admin moves an application along."""
from dataclasses import dataclass
from typing import Any

from django.db import IntegrityError, transaction

from apps.audit.services import log_action
from apps.common.exceptions import ServiceError
from apps.common.rules import ensure
from apps.nurses.models import account_email, has_account_password, set_account_password

from .. import messages
from ..models import ApplicationStatus as S
from ..models import EmailType, NurseApplication
from ..transitions import check_transition
from .approval import approve, resend_account_email
from .emails import send_template
from .status import lock_application, set_status


@dataclass(frozen=True)
class StatusChange:
    """What the admin asked for."""

    application_id: Any
    new_status: str
    admin: Any
    rejection_reason: str = ""
    specialization: str = ""
    request: Any = None


def _move(change, **fields):
    """Save an allowed status change and its audit entry."""
    with transaction.atomic():
        application = lock_application(change.application_id)
        ensure(not application.is_manual, messages.NOT_FOUND)
        previous = application.status
        check_transition(previous, change.new_status)
        set_status(application, change.new_status, changed_by=change.admin, **fields)
    log_action(actor=change.admin, action="application.status_changed", target=application,
               request=change.request, metadata={"from": previous, "to": change.new_status})
    return application


def _send_shortlisted(application):
    return send_template(application, EmailType.SHORTLISTED)


def _send_rejection(application):
    return send_template(application, EmailType.REJECTION, reason=application.rejection_reason)


def _shortlist(change):
    application = _move(change)
    return application, _send_shortlisted(application)


def _reject(change):
    reason = change.rejection_reason.strip()
    ensure(reason, messages.REASON_REQUIRED)
    application = _move(change, rejection_reason=reason)
    return application, _send_rejection(application)


# requested status -> the function that carries it out
HANDLERS = {
    S.SHORTLISTED: _shortlist,
    S.REJECTED: _reject,
    S.APPROVED: approve,
}


def change_status(change):
    """Save the new status, then email the applicant. Returns (application, email_sent).

    If the email fails, the new status is kept and the admin can use resend_email.
    """
    ensure(change.new_status in HANDLERS, messages.NOT_AN_ADMIN_MOVE)
    return HANDLERS[change.new_status](change)


# current status -> sends its email again; returns (application, sent)
RESENDERS = {
    S.SHORTLISTED: lambda application: (application, _send_shortlisted(application)),
    S.REJECTED: lambda application: (application, _send_rejection(application)),
    S.APPROVED: resend_account_email,
    S.EMAIL_SENT: resend_account_email,
}


def resend_email(*, application_id, admin, request=None):
    application = NurseApplication.objects.filter(is_manual=False).select_related("user").filter(pk=application_id).first()
    ensure(application, messages.NOT_FOUND)
    ensure(application.status in RESENDERS, messages.RESEND_NOTHING)
    application, sent = RESENDERS[application.status](application)
    log_action(actor=admin, action="application.email_resent", target=application, request=request,
               metadata={"status": application.status, "sent": sent})
    return application, sent


def create_nurse_credentials(*, application_id, email, password, admin, request=None):
    """Set the nurse's login email and initial password on an approved application account."""
    try:
        with transaction.atomic():
            application = lock_application(application_id)
            ensure(application.status in (S.APPROVED, S.EMAIL_SENT), messages.CREDENTIALS_NOT_READY)
            user = application.user
            ensure(user, messages.RESEND_NO_ACCOUNT)
            ensure(not has_account_password(user), messages.CREDENTIALS_ALREADY_CREATED)
            user.nurse_credentials.email = email
            user.nurse_credentials.save(update_fields=["email", "updated_at"])
            set_account_password(user, password)
    except IntegrityError:
        raise ServiceError("This login email is already in use.") from None

    log_action(actor=admin, action="nurse.credentials_created", target=user, request=request,
               metadata={"application": str(application.pk), "login_email": account_email(user)})
    return application
