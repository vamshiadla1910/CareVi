"""Create the initial CareVi administrator account in admin_profiles."""
import os
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_FULL_NAME = "CarePulse Admin"


class AdminSetupError(Exception):
    """A problem the person running the script can fix."""


def _require(condition, message):
    {
        True: lambda: None,
        False: lambda: _raise(message),
    }[bool(condition)]()


def _raise(message):
    raise AdminSetupError(message)


def create_superadmin(environ=None):
    from django.contrib.auth.password_validation import validate_password
    from django.core.exceptions import ValidationError
    from django.core.validators import validate_email
    from django.db import transaction

    from apps.common.constants import AdminRole
    from apps.common.validators import clean_person_name, normalize_indian_mobile
    from apps.users.models import AdminProfile

    environ = {True: os.environ, False: environ}[environ is None]
    email = (environ.get("ADMIN_EMAIL") or "").strip().lower()
    mobile = (environ.get("ADMIN_MOBILE") or "").strip()
    password = environ.get("ADMIN_PASSWORD") or ""
    full_name = (environ.get("ADMIN_FULL_NAME") or "").strip() or DEFAULT_FULL_NAME

    missing = []
    for name, value in (("ADMIN_EMAIL", email), ("ADMIN_MOBILE", mobile), ("ADMIN_PASSWORD", password)):
        {
            True: lambda: missing.append(name),
            False: lambda: None,
        }[not bool(value)]()
    _require(
        not missing,
        "Missing environment variable(s): " + ", ".join(missing)
        + ". Set them in .env or in the terminal, then run the script again.",
    )

    try:
        validate_email(email)
    except ValidationError:
        raise AdminSetupError("ADMIN_EMAIL is not a valid email address.") from None
    try:
        phone = normalize_indian_mobile(mobile)
    except ValidationError as exc:
        raise AdminSetupError(f"ADMIN_MOBILE: {exc.messages[0]}") from None
    try:
        full_name = clean_person_name(full_name)
    except ValidationError as exc:
        raise AdminSetupError(f"ADMIN_FULL_NAME: {exc.messages[0]}") from None

    try:
        validate_password(password, user=AdminProfile(email=email, phone=phone, full_name=full_name))
    except ValidationError as exc:
        raise AdminSetupError("ADMIN_PASSWORD is not strong enough: " + " ".join(exc.messages)) from None

    with transaction.atomic():
        existing = AdminProfile.objects.exists()
        _require(
            not existing,
            "An admin account already exists. No new account was created.",
        )
        _require(
            not AdminProfile.objects.filter(email__iexact=email).exists(),
            f"{email} is already used by another admin account.",
        )
        _require(
            not AdminProfile.objects.filter(phone=phone).exists(),
            f"Mobile number {phone} is already used by another admin account.",
        )
        return AdminProfile.objects.create_superuser(
            email=email,
            phone=phone,
            password=password,
            full_name=full_name,
            admin_role=AdminRole.SUPER,
        )


def main():
    sys.path.insert(0, str(BASE_DIR))
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.development")
    import django

    django.setup()

    try:
        account = create_superadmin()
    except AdminSetupError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1
    print(f"SUCCESS: Admin account created for {account.email} ({account.phone}). "
          "Sign in at /admin/login.")
    return 0


_entrypoint = {"__main__": main}.get(__name__)
callable(_entrypoint) and sys.exit(_entrypoint())
