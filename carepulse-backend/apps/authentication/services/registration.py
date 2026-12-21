"""New patient accounts."""
from django.db import IntegrityError, transaction

from apps.audit.services import log_action
from apps.common.constants import Role
from apps.common.exceptions import ServiceError
from apps.common.rules import check_rules
from apps.patients.services import create_patient_profile
from apps.users.models import User
from apps.users.selectors import email_is_registered, phone_is_registered

REGISTRATION_RULES = (
    (lambda data: not email_is_registered(data["email"]),
     "An account with this email address already exists. Please sign in."),
    (lambda data: not phone_is_registered(data["phone"]),
     "This mobile number is already registered. Please sign in."),
)


def register_patient(*, data, request=None):
    check_rules(REGISTRATION_RULES, data)
    try:
        with transaction.atomic():
            user = User.objects.create_user(
                email=data["email"],
                phone=data["phone"],
                password=data["password"],  # hashed by create_user; the plain text is never stored
                full_name=data["fullName"],
                avatar=data.get("avatar", ""),
                role=Role.PATIENT,
            )
            create_patient_profile(user=user)
    except IntegrityError:
        raise ServiceError("An account with this email or mobile number already exists.") from None

    log_action(actor=user, action="user.registered", target=user, request=request,
               metadata={"role": Role.PATIENT})
    return user
