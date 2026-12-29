"""Write actions on patient and nurse accounts."""
from django.db import IntegrityError, transaction

from apps.audit.services import log_action
from apps.common.constants import Role
from apps.common.exceptions import ServiceError
from apps.patients.models import PatientProfile
from apps.users.history import record_patient_account_event

ACCOUNT_FIELDS = {"fullName": "full_name", "email": "email", "phone": "phone", "avatar": "avatar"}
ROLE_PROFILES = {
    Role.PATIENT: (PatientProfile, {}, ("address",)),
}
NO_PROFILE = (None, {}, ())
MISSING = object()


def _save_changes(record, values):
    previous = {name: getattr(record, name) for name in values}
    changed = list(filter(lambda name: previous[name] != values[name], values))
    for name in changed:
        setattr(record, name, values[name])
    timestamps = {True: ["updated_at"], False: []}[hasattr(record, "updated_at")]
    {
        True: lambda: record.save(update_fields=changed + timestamps),
        False: lambda: None,
    }[bool(changed)]()
    return changed, previous


def _profile_values(data, editable):
    values = {}
    for name in editable:
        value = data.get(name, MISSING)
        {
            True: lambda: values.update({name: value.strip()}),
            False: lambda: None,
        }[value is not MISSING]()
    return values


def _update_role_profile(user, data):
    model, defaults, editable = ROLE_PROFILES.get(user.role, NO_PROFILE)
    values = _profile_values(data, editable)
    profile_result = {
        True: lambda: _save_profile_record(model, user, defaults, values),
        False: lambda: ([], {}, None),
    }[bool(model and values)]()
    return profile_result


def _save_profile_record(model, user, defaults, values):
    profile, _ = model.objects.get_or_create(user=user, defaults=defaults)
    changed, previous = _save_changes(profile, values)
    return changed, previous, profile


def _patient_history_values(field_name, old_value, new_value):
    return {
        True: (
            {True: "photo", False: ""}[bool(old_value)],
            {True: "photo", False: "removed"}[bool(new_value)],
        ),
        False: (str(old_value), str(new_value)),
    }[field_name == "avatar"]


def _patient_history_action(field_name, new_value):
    photo_action = {
        True: "photo_removed",
        False: "photo_changed",
    }[not bool(new_value)]
    return {
        "email": "email_changed",
        "phone": "phone_changed",
        "avatar": photo_action,
    }.get(field_name, "profile_updated")


def _record_patient_changes(user, changed, before, current, request):
    for field_name in changed:
        old_value, new_value = _patient_history_values(
            field_name,
            before[field_name],
            getattr(current, field_name),
        )
        record_patient_account_event(
            user,
            _patient_history_action(field_name, getattr(current, field_name)),
            request=request,
            field_name=field_name,
            old_value=old_value,
            new_value=new_value,
        )


def update_profile(*, user, data, request=None):
    """Save the signed-in user's own profile. The account role never changes here."""
    account = {}
    for api_name, column in ACCOUNT_FIELDS.items():
        value = data.get(api_name, MISSING)
        {
            True: lambda: account.update({column: value}),
            False: lambda: None,
        }[value is not MISSING]()
    try:
        with transaction.atomic():
            account_changed, account_before = _save_changes(user, account)
            profile_changed, profile_before, profile = _update_role_profile(user, data)
            changed = account_changed + profile_changed
            _record_patient_changes(
                user,
                account_changed,
                account_before,
                user,
                request,
            )
            _record_patient_changes(
                user,
                profile_changed,
                profile_before,
                profile,
                request,
            )
    except IntegrityError:
        raise ServiceError("This email address or mobile number is already used by another account.") from None

    {
        True: lambda: log_action(
            actor=user,
            action="user.profile_updated",
            target=user,
            request=request,
            metadata={"fields": changed},
        ),
        False: lambda: None,
    }[bool(changed)]()
    return user
