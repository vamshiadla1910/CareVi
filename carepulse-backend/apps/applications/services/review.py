"""Steps 3-4: an admin moves an application along."""
from dataclasses import dataclass
from typing import Any

from django.db import transaction

from apps.audit.services import log_action
from apps.common.rules import ensure

from .. import messages
from ..models import ApplicationStatus as S
from ..models import EmailType
from ..transitions import check_transition
from .approval import approve
from .emails import send_template
from .history import lock_application, set_status


@dataclass(frozen=True)
class StatusChange:
    """What the admin asked for."""

    application_id: Any
    new_status: str
    admin: Any
    remarks: str = ""
    rejection_reason: str = ""
    specialization: str = ""
    request: Any = None


def _move(change, **fields):
    """Save an allowed status change, its history row and its audit entry."""
    with transaction.atomic():
        application = lock_application(change.application_id)
        previous = application.status
        check_transition(previous, change.new_status)
        set_status(application, change.new_status, changed_by=change.admin, remarks=change.remarks.strip(), **fields)
    log_action(actor=change.admin, action="application.status_changed", target=application,
               request=change.request, metadata={"from": previous, "to": change.new_status})
    return application


def _move_without_email(change):
    return _move(change), None


def _reject(change):
    reason = change.rejection_reason.strip()
    ensure(reason, messages.REASON_REQUIRED)
    application = _move(change, rejection_reason=reason)
    return application, send_template(application, EmailType.REJECTION, reason=reason,
                                      job=application.job_title or "working with CarePulse")


# requested status -> the function that carries it out
HANDLERS = {
    S.UNDER_REVIEW: _move_without_email,
    S.SHORTLISTED: _move_without_email,
    S.REJECTED: _reject,
    S.APPROVED: approve,
}


def change_status(change):
    """Returns (application, email_sent). email_sent is None when the change sends no email.

    A status without its own handler (Submitted, Email Sent) goes to _move_without_email, where
    check_transition refuses it: an admin may not set those.
    """
    return HANDLERS.get(change.new_status, _move_without_email)(change)
