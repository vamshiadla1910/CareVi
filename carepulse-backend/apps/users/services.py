"""Write actions on user accounts."""
from django.db import IntegrityError, transaction

from apps.audit.services import log_action
from apps.common.constants import AdminRole, Role
from apps.common.exceptions import ServiceError


def update_profile(*, user, data, request=None):
    """Save the signed-in user's own profile. `data` comes from ProfileUpdateSerializer.

    Role-specific fields are saved only for that role (address for patients, department and
    designation for admins) and ignored for other accounts. The role itself never changes here.
    """
    changed = []
    try:
        with transaction.atomic():
            account_fields = {"fullName": "full_name", "email": "email", "phone": "phone", "avatar": "avatar"}
            user_fields = []
            for key, field in account_fields.items():
                if key in data and getattr(user, field) != data[key]:
                    setattr(user, field, data[key].strip() if key == "fullName" else data[key])
                    user_fields.append(field)
            if user_fields:
                user.save(update_fields=user_fields)
                changed += user_fields

            if user.role == Role.PATIENT and "address" in data:
                from apps.patients.models import PatientProfile

                profile, _ = PatientProfile.objects.get_or_create(user=user)
                if profile.address != data["address"].strip():
                    profile.address = data["address"].strip()
                    profile.save(update_fields=["address", "updated_at"])
                    changed.append("address")

            if user.role == Role.ADMIN and ("department" in data or "designation" in data):
                from .models import AdminProfile

                profile, _ = AdminProfile.objects.get_or_create(user=user, defaults={"admin_role": AdminRole.SUPER})
                admin_fields = [f for f in ("department", "designation")
                                if f in data and getattr(profile, f) != data[f].strip()]
                for f in admin_fields:
                    setattr(profile, f, data[f].strip())
                if admin_fields:
                    profile.save(update_fields=admin_fields)
                    changed += admin_fields
    except IntegrityError:
        # Another account took this email or mobile number at the same moment.
        raise ServiceError("This email address or mobile number is already used by another account.") from None

    if changed:
        # Field names only: never the values (no personal data in the audit log).
        log_action(actor=user, action="user.profile_updated", target=user, request=request,
                   metadata={"fields": changed})
    return user
