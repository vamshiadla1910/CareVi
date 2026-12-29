"""Creating nurse accounts (admins only)."""
import logging

from django.db import IntegrityError, transaction
from django.utils import timezone

from apps.audit.services import log_action
from apps.authentication.services import send_password_email
from apps.common.constants import Role
from apps.common.exceptions import ServiceError
from apps.common.rules import ensure
from apps.users.models import AdminProfile, User
from apps.users.selectors import email_is_registered, phone_is_registered

from .models import NurseProfile

logger = logging.getLogger("carepulse")


def _creator_fields(created_by):
    return {
        AdminProfile: {"created_by": None, "created_by_admin": created_by},
        User: {"created_by": created_by, "created_by_admin": None},
    }.get(type(created_by), {"created_by": None, "created_by_admin": None})


def next_nurse_id():
    """The next staff number for this year, e.g. CPN-2026-00007.

    Two admins approving at the same moment could compute the same number; the unique column then
    refuses the second one, which create_nurse_account reports as a normal error to retry.
    """
    prefix = f"CPN-{timezone.now():%Y}-"
    last = (NurseProfile.objects.filter(nurse_id__startswith=prefix)
            .order_by("-nurse_id").values_list("nurse_id", flat=True).first())
    number = int(last[len(prefix):]) + 1 if last else 1
    return f"{prefix}{number:05d}"


def create_nurse_account(*, full_name, email, phone, specialization, city, created_by,
                         experience="", qualification="", preferred_shift="", registration_number="",
                         application=None):
    """Creates the nurse user (no usable password yet) and their profile. Sends no email.

    Runs in its own savepoint, so a caller's surrounding transaction is rolled back on failure.
    Returns the new User.
    """
    ensure(not email_is_registered(email), "An account with this email address already exists.")
    ensure(not phone_is_registered(phone), "This mobile number is already registered.")

    try:
        with transaction.atomic():
            user = User.objects.create_user(
                email=email, phone=phone, password=None, full_name=full_name, role=Role.NURSE
            )
            NurseProfile.objects.create(
                user=user,
                nurse_id=next_nurse_id(),
                application=application,
                qualification=qualification,
                experience=experience,
                specialization=specialization,
                city=city,
                preferred_shift=preferred_shift,
                registration_number=registration_number,
                **_creator_fields(created_by),
            )
    except IntegrityError:
        raise ServiceError("An account with this email or mobile number already exists, "
                           "or the staff number was just taken. Please try again.") from None
    return user


def create_nurse(*, data, created_by, request=None):
    """Creates the nurse's account with no usable password and emails a 'set your password' link.

    Returns (user, email_sent).
    """
    user = create_nurse_account(
        full_name=data["fullName"], email=data["email"], phone=data["phone"],
        specialization=data["specialization"], city=data["city"], created_by=created_by,
        experience=data.get("experience", ""), preferred_shift=data.get("preferredShift", ""),
        registration_number=data.get("registrationNumber", ""),
    )

    log_action(actor=created_by, action="nurse.created", target=user, request=request,
               metadata={"role": Role.NURSE})
    try:
        send_password_email(user, new_account=True)
        email_sent = True
    except Exception:  # noqa: BLE001 - the account exists; the admin can resend from 'Forgot password'
        logger.exception("Set-password email for a new nurse could not be sent")
        email_sent = False
    return user, email_sent
