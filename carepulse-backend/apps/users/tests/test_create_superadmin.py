"""scripts/create_superadmin.py: one admin, from environment variables."""
import importlib.util
from pathlib import Path

import pytest
from rest_framework.test import APIClient

from apps.authentication.tests.helpers import PASSWORD, make_user, sign_in
from apps.common.constants import AdminRole, Role
from apps.users.models import AdminProfile, User

pytestmark = pytest.mark.django_db

_spec = importlib.util.spec_from_file_location(
    "create_superadmin", Path(__file__).resolve().parents[3] / "scripts" / "create_superadmin.py")
script = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(script)

ENV = {"ADMIN_EMAIL": "Boss@Example.com", "ADMIN_MOBILE": "98765 43219", "ADMIN_PASSWORD": "Care-Pulse-Admin-2026",
       "ADMIN_FULL_NAME": "Asha Rao"}


def test_creates_admin_who_can_sign_in():
    account = script.create_superadmin(ENV)
    assert account.email == "boss@example.com" and account.phone == "+919876543219"
    assert account.role == Role.ADMIN and account.is_staff and account.is_superuser
    assert account.admin_role == AdminRole.SUPER
    assert account.check_password("Care-Pulse-Admin-2026")  # stored hashed
    assert account.password != "Care-Pulse-Admin-2026"

    client = APIClient()
    res = sign_in(client, "boss@example.com", "Care-Pulse-Admin-2026", path="/api/v1/auth/admin/login/")
    assert res.status_code == 200
    assert client.get("/api/v1/auth/admin/check/").status_code == 200


@pytest.mark.parametrize("missing", ["ADMIN_EMAIL", "ADMIN_MOBILE", "ADMIN_PASSWORD"])
def test_missing_variable_is_reported(missing):
    env = {k: v for k, v in ENV.items() if k != missing}
    with pytest.raises(script.AdminSetupError, match=missing):
        script.create_superadmin(env)
    assert not User.objects.exists()


@pytest.mark.parametrize("key, value, message", [
    ("ADMIN_EMAIL", "not-an-email", "ADMIN_EMAIL"),
    ("ADMIN_MOBILE", "12345", "ADMIN_MOBILE"),
    ("ADMIN_PASSWORD", "password", "not strong enough"),
])
def test_invalid_values_are_reported(key, value, message):
    with pytest.raises(script.AdminSetupError, match=message):
        script.create_superadmin({**ENV, key: value})
    assert not User.objects.exists()


def test_password_is_never_in_the_error_message():
    with pytest.raises(script.AdminSetupError) as exc:
        script.create_superadmin({**ENV, "ADMIN_PASSWORD": "abc12345"})
    assert "abc12345" not in str(exc.value)


def test_second_run_does_not_create_another_admin():
    script.create_superadmin(ENV)
    with pytest.raises(script.AdminSetupError, match="already exists"):
        script.create_superadmin({**ENV, "ADMIN_EMAIL": "other@example.com", "ADMIN_MOBILE": "9876543218"})
    assert AdminProfile.objects.count() == 1


def test_admin_may_share_email_and_phone_with_patient_accounts():
    patient_email = make_user(Role.PATIENT, email="boss@example.com", phone="9876500001")
    patient_phone = make_user(Role.PATIENT, email="other@example.com", phone="9876543219")

    account = script.create_superadmin(ENV)

    assert account.email == patient_email.email
    assert account.phone == patient_phone.phone
    assert User.objects.count() == 2
    assert AdminProfile.objects.count() == 1


def test_patient_cannot_use_admin_endpoints():
    make_user(Role.PATIENT, email="pat@example.com", phone="9876500001")
    client = APIClient()
    assert sign_in(client, "pat@example.com").status_code == 200
    assert client.get("/api/v1/auth/admin/check/").status_code in (401, 403)
    assert sign_in(APIClient(), "pat@example.com", path="/api/v1/auth/admin/login/").status_code == 400


def test_registration_cannot_create_an_admin():
    res = APIClient().post("/api/v1/auth/register/", {
        "fullName": "Sneaky Person", "email": "sneaky@example.com", "phone": "9876500002",
        "password": PASSWORD, "confirmPassword": PASSWORD, "role": "admin", "is_staff": True, "is_superuser": True,
    }, format="json")
    assert res.status_code == 201, res.data
    user = User.objects.get(email="sneaky@example.com")
    assert user.role == Role.PATIENT and not user.is_staff and not user.is_superuser
