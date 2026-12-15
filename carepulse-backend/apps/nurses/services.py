"""Creating nurse accounts (admins only)."""
import logging

from django.db import IntegrityError, transaction

from apps.audit.services import log_action
from apps.authentication.services import send_password_email
from apps.common.constants import Role
from apps.common.exceptions import ServiceError
from apps.users.models import User
from apps.users.selectors import email_is_registered, phone_is_registered

from .models import NurseProfile

logger = logging.getLogger("carepulse")


def create_nurse(*, data, created_by, request=None):
    """Creates the nurse's account with no usable password and emails a 'set your password' link.

    Returns (user, email_sent).
    """
    email, phone = data["email"], data["phone"]
    if email_is_registered(email):
        raise ServiceError("An account with this email address already exists.")
    if phone_is_registered(phone):
        raise ServiceError("This mobile number is already registered.")

    try:
        with transaction.atomic():
            user = User.objects.create_user(
                email=email, phone=phone, password=None, full_name=data["fullName"], role=Role.NURSE
            )
            NurseProfile.objects.create(
                user=user,
                experience=data.get("experience", ""),
                specialization=data["specialization"],
                city=data["city"],
                preferred_shift=data.get("preferredShift", ""),
                registration_number=data.get("registrationNumber", ""),
                created_by=created_by,
            )
    except IntegrityError:
        raise ServiceError("An account with this email or mobile number already exists.") from None

    log_action(actor=created_by, action="nurse.created", target=user, request=request,
               metadata={"role": Role.NURSE})
    try:
        send_password_email(user, new_account=True)
        email_sent = True
    except Exception:  # noqa: BLE001 - the account exists; the admin can resend from 'Forgot password'
        logger.exception("Set-password email for a new nurse could not be sent")
        email_sent = False
    return user, email_sent
