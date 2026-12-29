"""Write actions on user accounts."""
from django.db import IntegrityError, transaction

from apps.audit.services import log_action
from apps.common.constants import AdminRole, Role
from apps.common.exceptions import ServiceError
from apps.nurses.models import NurseCredential
from apps.patients.models import PatientProfile

from .models import AdminProfile

# API name -> column on the users table (every role)
ACCOUNT_FIELDS = {"fullName": "full_name", "email": "email", "phone": "phone", "avatar": "avatar"}

# role -> (profile table, values for a new profile row, columns that role may edit)
ROLE_PROFILES = {
    Role.PATIENT: (PatientProfile, {}, ("address",)),
    Role.ADMIN: (AdminProfile, {"admin_role": AdminRole.SUPER}, ("department", "designation")),
}
NO_PROFILE = (None, {}, ())


def _save_changes(record, values):
    """Save only the values that differ from what is stored. Returns the changed column names."""
    changed = [name for name, value in values.items() if getattr(record, name) != value]
    for name in changed:
        setattr(record, name, values[name])
    if changed:
        timestamps = ["updated_at"] if hasattr(record, "updated_at") else []
        record.save(update_fields=changed + timestamps)
    return changed


def _update_role_profile(user, data):
    """Fields that belong to another role (e.g. department sent by a patient) are ignored."""
    model, defaults, editable = ROLE_PROFILES.get(user.role, NO_PROFILE)
    values = {name: data[name].strip() for name in editable if name in data}
    if not values:
        return []
    profile, _ = model.objects.get_or_create(user=user, defaults=defaults)
    return _save_changes(profile, values)


def update_profile(*, user, data, request=None):
    """Save the signed-in user's own profile. `data` comes from ProfileUpdateSerializer.
    The role itself never changes here."""
    account = {column: data[name] for name, column in ACCOUNT_FIELDS.items() if name in data}
    try:
        with transaction.atomic():
            if user.role == Role.NURSE:
                credential = NurseCredential.objects.select_for_update().get(user=user)
                changed = _save_changes(credential, account) + _update_role_profile(user, data)
            else:
                changed = _save_changes(user, account) + _update_role_profile(user, data)
    except IntegrityError:
        # Another account took this email or mobile number at the same moment.
        raise ServiceError("This email address or mobile number is already used by another account.") from None

    if changed:
        # Field names only: never the values (no personal data in the audit log).
        log_action(actor=user, action="user.profile_updated", target=user, request=request,
                   metadata={"fields": changed})
    return user
