"""Steps 5-7: approve, create the nurse account, email the set-password link.

The account is created with no usable password, so approval alone never gives access: the nurse can sign in
only after opening the emailed link and choosing a password.
"""
from django.db import transaction

from apps.audit.services import log_action
from apps.common.rules import check_rules
from apps.nurses.models import has_account_password
from apps.nurses.services import create_nurse_account

from .. import messages
from ..models import ApplicationStatus as S
from ..transitions import check_transition
from .emails import send_account_email
from .status import lock_application, set_status


def _deliver_account_email(application, user):
    """Send the email; once delivered, an Approved application becomes Email Sent."""
    sent = send_account_email(application, user)
    with transaction.atomic():
        application = lock_application(application.pk)
        if sent and application.status == S.APPROVED:
            check_transition(application.status, S.EMAIL_SENT, system=True)
            set_status(application, S.EMAIL_SENT)
    return application, sent


def approve(change):
    """The account and the Approved status are saved together (both or neither). The email is sent after;
    if it fails the application stays Approved and the admin can use resend_account_email."""
    with transaction.atomic():
        application = lock_application(change.application_id)
        check_transition(application.status, S.APPROVED)
        specialization = change.specialization.strip() or application.job_title or application.qualification
        user = create_nurse_account(
            full_name=application.full_name, email=application.email, phone=application.phone,
            specialization=specialization[:120], city=application.location,
            qualification=application.qualification, experience=application.experience,
            created_by=change.admin, application=application,
        )
        set_status(application, S.APPROVED, changed_by=change.admin)

    log_action(actor=change.admin, action="application.approved", target=application, request=change.request,
               metadata={"nurse_user": str(user.pk)})
    log_action(actor=change.admin, action="nurse.created", target=user, request=change.request,
               metadata={"role": user.role, "from_application": str(application.pk)})
    return _deliver_account_email(application, user)


RESEND_RULES = (
    (lambda application: application.user_id is not None, messages.RESEND_NO_ACCOUNT),
    (lambda application: not has_account_password(application.user), messages.RESEND_ALREADY_SET),
)


def resend_account_email(application):
    """Returns (application, sent). Only for a nurse who has not set a password yet."""
    check_rules(RESEND_RULES, application)
    return _deliver_account_email(application, application.user)
