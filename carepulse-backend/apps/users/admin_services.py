from datetime import datetime

from django.db import IntegrityError, transaction
from django.utils import timezone

from apps.authentication.serializers import check_password_rules
from apps.common.exceptions import ServiceError
from apps.common.rules import ensure

from .history import record_admin_history
from .models import AdminProfile

ACCOUNT_FIELDS = {
    "fullName": "full_name",
    "email": "email",
    "phone": "phone",
    "avatar": "avatar",
    "department": "department",
    "designation": "designation",
}
MISSING = object()


def _history_values(field_name, old_value, new_value):
    photo_values = {
        True: (
            {True: "photo", False: ""}[bool(old_value)],
            {True: "photo", False: "removed"}[bool(new_value)],
        ),
        False: (str(old_value), str(new_value)),
    }[field_name == "avatar"]
    return photo_values


def _change_action(field_name, new_value):
    photo_action = {
        True: "photo_removed",
        False: "photo_changed",
    }[not bool(new_value)]
    field_action = {
        "email": "email_changed",
        "phone": "phone_changed",
        "avatar": photo_action,
    }.get(field_name, "profile_updated")
    return field_action


def _apply_profile_changes(profile, data, request):
    changed = []
    for api_name, field_name in ACCOUNT_FIELDS.items():
        value = data.get(api_name, MISSING)
        changed_field = value is not MISSING and getattr(profile, field_name) != value
        outcome = {
            True: lambda: _save_field(profile, field_name, value, request, changed),
            False: lambda: None,
        }[changed_field]
        outcome()
    {
        True: lambda: profile.save(update_fields=changed + ["updated_at"]),
        False: lambda: None,
    }[bool(changed)]()
    return changed


def _save_field(profile, field_name, value, request, changed):
    old_value = getattr(profile, field_name)
    setattr(profile, field_name, value)
    changed.append(field_name)
    old_history, new_history = _history_values(field_name, old_value, value)
    record_admin_history(
        account=profile,
        action=_change_action(field_name, value),
        field_name=field_name,
        old_value=old_history,
        new_value=new_history,
        request=request,
    )


def update_admin_profile(*, account, data, request=None):
    try:
        with transaction.atomic():
            profile = AdminProfile.objects.select_for_update().get(pk=account.pk)
            email_changed = data.get("email", profile.email) != profile.email
            phone_changed = data.get("phone", profile.phone) != profile.phone
            contact_changed = email_changed or phone_changed
            password_valid = not contact_changed or profile.check_password(data.get("currentPassword", ""))
            {
                True: lambda: _apply_profile_changes(profile, data, request),
                False: lambda: record_admin_history(
                    account=profile,
                    action="profile_update_failed",
                    field_name="email,phone",
                    request=request,
                ),
            }[password_valid]()
    except IntegrityError:
        raise ServiceError("This email address or mobile number is already used by another admin account.") from None
    ensure(
        password_valid,
        "Your current password is incorrect. Enter it to change your email or phone number.",
        ServiceError,
    )
    return profile


def _record_password_change(profile, new_password, request):
    check_password_rules(new_password, profile, field="newPassword")
    profile.set_password(new_password)
    now = timezone.now()
    profile.sessions = list(map(
        lambda entry: {**entry, "revoked": True},
        filter(lambda entry: datetime.fromisoformat(entry["expiry"]) > now, profile.sessions),
    ))
    profile.save(update_fields=["password", "sessions", "updated_at"])
    record_admin_history(
        account=profile,
        action="password_changed",
        field_name="password",
        request=request,
    )


def change_admin_password(*, account, current_password, new_password, request=None):
    with transaction.atomic():
        profile = AdminProfile.objects.select_for_update().get(pk=account.pk)
        valid = profile.check_password(current_password)
        {
            True: lambda: _record_password_change(profile, new_password, request),
            False: lambda: record_admin_history(
                account=profile,
                action="password_change_failed",
                field_name="password",
                request=request,
            ),
        }[valid]()
    ensure(valid, "Your current password is incorrect.", ServiceError)
    return profile
