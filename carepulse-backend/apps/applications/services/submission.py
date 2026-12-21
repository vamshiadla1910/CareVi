"""Steps 1-2: a nurse submits the public application form."""
from django.db import IntegrityError, transaction

from apps.audit.services import log_action
from apps.common.exceptions import ServiceError
from apps.common.rules import check_rules
from apps.users.selectors import email_is_registered, phone_is_registered

from .. import messages
from ..models import ApplicationStatus, EmailType, NurseApplication
from ..selectors import has_open_application
from .emails import send_template
from .history import record_status

# One account per email / mobile: without these, a nurse account could not be created on approval.
SUBMISSION_RULES = (
    (lambda data: not has_open_application(data["email"], data["phone"]), messages.ALREADY_OPEN),
    (lambda data: not email_is_registered(data["email"]), messages.EMAIL_TAKEN),
    (lambda data: not phone_is_registered(data["phone"]), messages.PHONE_TAKEN),
)


def submit_application(*, data, resume, request=None):
    check_rules(SUBMISSION_RULES, data)
    try:
        with transaction.atomic():
            application = NurseApplication.objects.create(
                full_name=data["fullName"], email=data["email"], phone=data["phone"],
                qualification=data["qualification"], experience=data["experience"], location=data["location"],
                job_id=data.get("jobId", ""), job_title=data.get("jobTitle", ""),
                resume=resume, resume_name=resume.name[:255], resume_size=resume.size,
            )
            record_status(application, "", ApplicationStatus.SUBMITTED,
                          remarks="Application submitted by the nurse.")
    except IntegrityError:
        # The same form sent twice at the same moment (a double click): the database stops the second.
        raise ServiceError(messages.ALREADY_OPEN) from None

    log_action(action="application.submitted", target=application, request=request)
    send_template(application, EmailType.APPLICATION_RECEIVED, job=application.job_title or "a nursing role")
    return application
