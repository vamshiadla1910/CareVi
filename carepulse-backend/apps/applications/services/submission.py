"""Steps 1-2: a nurse submits the public application form."""
from django.db import IntegrityError, transaction

from apps.audit.services import log_action
from apps.common.constants import Role
from apps.common.exceptions import ServiceError
from apps.common.rules import check_rules
from apps.nurses.models import NurseCredential, has_account_password
from apps.users.models import User
from apps.users.selectors import email_is_registered, phone_is_registered

from .. import messages
from ..models import ApplicationStatus, EmailType, NurseApplication
from ..selectors import has_open_application
from .emails import send_template

# One account per email / mobile: without these, a nurse account could not be created on approval.
SUBMISSION_RULES = (
    (lambda data: not has_open_application(data["email"], data["phone"]), messages.ALREADY_OPEN),
    (lambda data: not email_is_registered(data["email"]) or _rejected_pending_account(data) is not None,
     messages.EMAIL_TAKEN),
    (lambda data: not phone_is_registered(data["phone"]) or _rejected_pending_account(data) is not None,
     messages.PHONE_TAKEN),
)


def _rejected_pending_account(data):
    """Return a disabled account and rejected application that may be reused for a new application."""
    credential = NurseCredential.objects.select_related("user").filter(
        email__iexact=data["email"],
        phone=data["phone"],
        user__role=Role.NURSE,
        user__is_active=False,
    ).first()
    user = credential.user if credential else None
    if user is None or has_account_password(user):
        return None
    application = NurseApplication.objects.filter(
        user=user, is_manual=False, status=ApplicationStatus.REJECTED,
    ).first()
    return (user, application) if application else None


def submit_application(*, data, resume, request=None):
    check_rules(SUBMISSION_RULES, data)
    try:
        with transaction.atomic():
            reusable_account = _rejected_pending_account(data)
            if reusable_account:
                user, rejected_application = reusable_account
                rejected_application.user = None
                rejected_application.save(update_fields=["user", "updated_at"])
            else:
                user = User.objects.create_user(
                    email=data["email"], phone=data["phone"], full_name=data["fullName"],
                    role=Role.NURSE, is_active=False,
                )
            application = NurseApplication.objects.create(
                full_name=data["fullName"], email=data["email"], phone=data["phone"],
                qualification=data["qualification"], experience=data["experience"], location=data["location"],
                job_id=data.get("jobId", ""), job_title=data.get("jobTitle", ""),
                resume=resume, resume_name=resume.name[:255], resume_size=resume.size, user=user,
            )
    except IntegrityError:
        # The same form sent twice at the same moment (a double click): the database stops the second.
        raise ServiceError(messages.ALREADY_OPEN) from None

    log_action(action="application.submitted", target=application, request=request)
    send_template(application, EmailType.APPLICATION_RECEIVED)
    return application
