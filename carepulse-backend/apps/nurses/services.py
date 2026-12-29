"""Creating nurse accounts (admins only)."""
import logging

from django.db import IntegrityError, transaction
from django.utils import timezone

from apps.applications.models import ApplicationStatus, NurseApplication
from apps.audit.services import log_action
from apps.authentication.services import send_password_email
from apps.common.constants import Role
from apps.common.exceptions import ServiceError
from apps.common.rules import ensure
from apps.nurses.models import account_email, account_phone, has_account_password
from apps.users.models import User
from apps.users.selectors import email_is_registered, phone_is_registered

logger = logging.getLogger("carepulse")


def next_nurse_id():
    """The next staff number for this year, e.g. CPN-2026-00007.

    Two admins approving at the same moment could compute the same number; the unique column then
    refuses the second one, which create_nurse_account reports as a normal error to retry.
    """
    prefix = f"CPN-{timezone.now():%Y}-"
    last = (NurseApplication.objects.filter(nurse_id__startswith=prefix)
            .order_by("-nurse_id").values_list("nurse_id", flat=True).first())
    number = int(last[len(prefix):]) + 1 if last else 1
    return f"{prefix}{number:05d}"


def create_nurse_account(*, full_name, email, phone, specialization, city, created_by,
                         experience="", qualification="", preferred_shift="", registration_number="",
                         application=None, password=None):
    """Creates the nurse user and profile. Sends no email.

    Runs in its own savepoint, so a caller's surrounding transaction is rolled back on failure.
    Returns the new User.
    """
    try:
        with transaction.atomic():
            if application and application.user_id:
                user = application.user
                ensure(
                    account_email(user).casefold() == email.casefold()
                    and account_phone(user) == phone
                    and user.role == Role.NURSE
                    and not has_account_password(user),
                    "The pending nurse account does not match this application.",
                )
                user.is_active = True
                user.save(update_fields=["is_active"])
            else:
                ensure(not email_is_registered(email), "An account with this email address already exists.")
                ensure(not phone_is_registered(phone), "This mobile number is already registered.")
                user = User.objects.create_user(
                    email=email, phone=phone, password=password, full_name=full_name, role=Role.NURSE
                )
            credential = user.nurse_credentials
            credential.email = email
            credential.phone = phone
            credential.full_name = full_name
            credential.nurse_id = next_nurse_id()
            credential.qualification = qualification
            credential.experience = experience
            credential.specialization = specialization
            credential.city = city
            credential.preferred_shift = preferred_shift
            credential.registration_number = registration_number
            if password:
                credential.set_password(password)
            credential.save()
            nurse_fields = {
                "user": user,
                "nurse_id": credential.nurse_id,
                "nurse_qualification": qualification,
                "nurse_experience": experience,
                "specialization": specialization,
                "city": city,
                "preferred_shift": preferred_shift,
                "registration_number": registration_number,
                "nurse_created_by": created_by,
                "nurse_profile_created_at": timezone.now(),
                "nurse_profile_updated_at": timezone.now(),
            }
            if application:
                for field, value in nurse_fields.items():
                    setattr(application, field, value)
                application.save(update_fields=[*nurse_fields, "updated_at"])
            else:
                NurseApplication.objects.create(
                    full_name=full_name,
                    email=email,
                    phone=phone,
                    qualification="",
                    experience="",
                    location=city,
                    resume="",
                    resume_name="",
                    resume_size=0,
                    status=ApplicationStatus.EMAIL_SENT if password else ApplicationStatus.APPROVED,
                    user=user,
                    is_manual=True,
                    **{field: value for field, value in nurse_fields.items() if field != "user"},
                )
    except IntegrityError:
        raise ServiceError("An account with this email or mobile number already exists, "
                           "or the staff number was just taken. Please try again.") from None
    return user


def create_nurse(*, data, created_by, request=None):
    """Creates a nurse account, optionally using credentials supplied by the admin.

    Returns (user, email_sent); email_sent is None when credentials were set directly.
    """
    password = data.get("password") or None
    user = create_nurse_account(
        full_name=data["fullName"], email=data["email"], phone=data["phone"],
        specialization=data["specialization"], city=data["city"], created_by=created_by,
        experience=data.get("experience", ""), preferred_shift=data.get("preferredShift", ""),
        registration_number=data.get("registrationNumber", ""), password=password,
    )

    log_action(actor=created_by, action="nurse.created", target=user, request=request,
               metadata={"role": Role.NURSE})
    if password:
        log_action(actor=created_by, action="nurse.credentials_created", target=user, request=request,
                   metadata={"application": None, "manual": True})
        return user, None

    try:
        send_password_email(user, new_account=True)
        email_sent = True
    except Exception:  # noqa: BLE001 - the account exists; the admin can resend from 'Forgot password'
        logger.exception("Set-password email for a new nurse could not be sent")
        email_sent = False
    if email_sent:
        nurse_application = user.nurse_application
        nurse_application.status = ApplicationStatus.EMAIL_SENT
        nurse_application.save(update_fields=["status", "updated_at"])
    return user, email_sent


def update_nurse_profile(*, user, data, request=None):
    """Persist the signed-in nurse's account fields and professional profile."""
    with transaction.atomic():
        credential = user.nurse_credentials
        changed_credential_fields = []
        full_name = data.get("fullName") or data.get("name")
        if full_name and full_name != credential.full_name:
            credential.full_name = full_name
            changed_credential_fields.append("full_name")
        if "avatar" in data and data["avatar"] != credential.avatar:
            credential.avatar = data["avatar"] or ""
            changed_credential_fields.append("avatar")

        profile = getattr(user, "nurse_application", None)
        if profile is None:
            profile = NurseApplication.objects.create(
                full_name=credential.full_name,
                email=credential.email,
                phone=credential.phone,
                location="",
                status=ApplicationStatus.EMAIL_SENT if has_account_password(user) else ApplicationStatus.APPROVED,
                user=user,
                is_manual=True,
                nurse_id=next_nurse_id(),
                nurse_profile_created_at=timezone.now(),
                nurse_profile_updated_at=timezone.now(),
            )

        profile_fields = {
            "qualification": "qualification",
            "experience": "experience",
            "specialization": "specialization",
            "city": "city",
            "preferredShift": "preferred_shift",
            "registrationNumber": "registration_number",
        }
        for api_field, model_field in profile_fields.items():
            if api_field in data and getattr(credential, model_field) != data[api_field].strip():
                setattr(credential, model_field, data[api_field].strip())
                changed_credential_fields.append(model_field)
        if changed_credential_fields:
            credential.save(update_fields=[*changed_credential_fields, "updated_at"])
            if profile.is_manual:
                profile.full_name = credential.full_name
                profile.nurse_qualification = credential.qualification
                profile.nurse_experience = credential.experience
                profile.specialization = credential.specialization
                profile.city = credential.city
                profile.preferred_shift = credential.preferred_shift
                profile.registration_number = credential.registration_number
                profile.save(update_fields=[
                    "full_name", "nurse_qualification", "nurse_experience", "specialization",
                    "city", "preferred_shift", "registration_number", "updated_at",
                ])

    if changed_credential_fields:
        log_action(actor=user, action="nurse.profile_updated", target=user, request=request,
                   metadata={"fields": changed_credential_fields})
    return User.objects.select_related("nurse_application", "nurse_credentials").get(pk=user.pk)
