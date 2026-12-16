"""Create the initial CarePulse super-admin account from environment variables.

CarePulse has exactly one admin, so this script refuses to run when an admin already exists.

Required environment variables (put them in .env, or set them in the terminal):
    ADMIN_EMAIL       e.g. admin@example.com
    ADMIN_MOBILE      10-digit Indian mobile, e.g. 9876543210
    ADMIN_PASSWORD    must pass the same password rules as patient sign-up
Optional:
    ADMIN_FULL_NAME   defaults to "CarePulse Admin"

Run from the carepulse-backend folder:
    .venv\\Scripts\\python.exe scripts\\create_superadmin.py

The password is never printed. Remove ADMIN_PASSWORD from .env after the admin is created.
"""
import os
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

DEFAULT_FULL_NAME = "CarePulse Admin"


class AdminSetupError(Exception):
    """A problem the person running the script can fix (shown without a traceback)."""


def create_superadmin(environ=None):
    """Create the admin described by `environ` (default: os.environ). Returns the new user."""
    from django.core.exceptions import ValidationError
    from django.core.validators import validate_email
    from django.db import transaction
    from django.contrib.auth.password_validation import validate_password

    from apps.common.constants import Role
    from apps.common.validators import clean_person_name, normalize_indian_mobile
    from apps.users.models import User

    environ = os.environ if environ is None else environ
    email = (environ.get("ADMIN_EMAIL") or "").strip().lower()
    mobile = (environ.get("ADMIN_MOBILE") or "").strip()
    password = environ.get("ADMIN_PASSWORD") or ""
    full_name = (environ.get("ADMIN_FULL_NAME") or "").strip() or DEFAULT_FULL_NAME

    missing = [name for name, value in (("ADMIN_EMAIL", email), ("ADMIN_MOBILE", mobile),
                                        ("ADMIN_PASSWORD", password)) if not value]
    if missing:
        raise AdminSetupError("Missing environment variable(s): " + ", ".join(missing)
                              + ". Set them in .env or in the terminal, then run the script again.")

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

    # Same password rules as patient sign-up (checked against the new account's name, email and mobile).
    try:
        validate_password(password, user=User(email=email, phone=phone, full_name=full_name))
    except ValidationError as exc:
        raise AdminSetupError("ADMIN_PASSWORD is not strong enough: " + " ".join(exc.messages)) from None

    with transaction.atomic():
        existing_admin = User.objects.filter(role=Role.ADMIN).first()
        if existing_admin is not None:
            raise AdminSetupError(
                f"An admin account already exists ({existing_admin.email}). CarePulse allows only one admin, "
                "so no new account was created.")
        if User.objects.filter(email__iexact=email).exists():
            raise AdminSetupError(f"{email} is already used by another account. Choose a different ADMIN_EMAIL.")
        if User.objects.filter(phone=phone).exists():
            raise AdminSetupError(f"Mobile number {phone} is already used by another account. "
                                  "Choose a different ADMIN_MOBILE.")
        return User.objects.create_superuser(email=email, phone=phone, password=password, full_name=full_name)


def main():
    sys.path.insert(0, str(BASE_DIR))
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.development")
    import django

    django.setup()  # also loads .env, so ADMIN_* values may be kept there

    try:
        user = create_superadmin()
    except AdminSetupError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1
    print(f"SUCCESS: Admin account created for {user.email} ({user.phone}). "
          "Sign in at /admin/login. Remove ADMIN_PASSWORD from .env now.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
