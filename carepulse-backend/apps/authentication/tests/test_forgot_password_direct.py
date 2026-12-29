"""Forgot password without email: registered email + new password (+ confirm) sets the password."""
import pytest
from django.conf import settings
from django.core import mail
from rest_framework.test import APIClient

from apps.common.constants import Role
from apps.users.models import User

from .helpers import PASSWORD, make_user, sign_in

pytestmark = pytest.mark.django_db

URL = "/api/v1/auth/forgot-password/"
NEW = "Fresh-Start-2027"


def _reset(client, email, new=NEW, confirm=None):
    return client.post(URL, {"email": email, "new_password": new, "confirm_password": confirm or new}, format="json")


@pytest.mark.parametrize("role", [Role.PATIENT, Role.NURSE])
def test_password_updated_for_every_role_and_nothing_else_changes(api, role):
    user = make_user(role, email="person@example.com", phone="9876500001", full_name="Ananya Rao")
    before = (user.email, user.role, user.full_name, user.phone, User.objects.count())

    res = _reset(api, "Person@Example.com")
    assert res.status_code == 200, res.data
    assert res.data["success"] is True

    user.refresh_from_db()
    assert user.check_password(NEW)
    assert not user.check_password(PASSWORD)
    assert (user.email, user.role, user.full_name, user.phone, User.objects.count()) == before
    assert len(mail.outbox) == 0  # no email sent
    assert sign_in(APIClient(), "person@example.com", password=NEW).status_code == 200


def test_admin_only_account_is_not_reset_by_existing_password_apis(api):
    admin = make_user(Role.ADMIN, email="person@example.com", phone="9876500001")

    direct = _reset(api, admin.email)
    emailed = api.post("/api/v1/auth/password/forgot/", {"identifier": admin.email}, format="json")

    assert direct.status_code == 400
    assert direct.data["message"] == "No account found with this email address."
    assert emailed.status_code == 200
    assert len(mail.outbox) == 0
    admin.refresh_from_db()
    assert admin.check_password(PASSWORD)


def test_reset_with_shared_email_updates_only_the_patient_account(api):
    patient = make_user(Role.PATIENT, email="shared@example.com", phone="9876500001")
    admin = make_user(Role.ADMIN, email="shared@example.com", phone="9876500002")

    response = _reset(api, patient.email)

    assert response.status_code == 200
    patient.refresh_from_db()
    admin.refresh_from_db()
    assert patient.check_password(NEW)
    assert admin.check_password(PASSWORD)


def test_unknown_email_rejected(api):
    res = _reset(api, "nobody@example.com")
    assert res.status_code == 400
    assert res.data["message"] == "No account found with this email address."


def test_mismatched_passwords_rejected(api):
    make_user(email="person@example.com")
    res = _reset(api, "person@example.com", confirm="Something-Else-2027")
    assert res.status_code == 400
    assert "confirm_password" in res.data["errors"]


@pytest.mark.parametrize("weak", ["12345678", "short", "password"])
def test_weak_password_rejected(api, weak):
    user = make_user(email="person@example.com")
    res = _reset(api, "person@example.com", new=weak)
    assert res.status_code == 400
    assert "new_password" in res.data["errors"]
    user.refresh_from_db()
    assert user.check_password(PASSWORD)  # unchanged


def test_missing_fields_rejected(api):
    res = api.post(URL, {"email": ""}, format="json")
    assert res.status_code == 400
    assert {"email", "new_password", "confirm_password"} <= set(res.data["errors"])


def test_other_devices_signed_out_and_lockout_cleared(api):
    make_user(email="person@example.com")
    device = APIClient()
    sign_in(device, "person@example.com")
    for _ in range(settings.LOGIN_MAX_FAILURES):
        sign_in(api, "person@example.com", password="wrong-pass")
    assert sign_in(api, "person@example.com").status_code == 429

    assert _reset(api, "person@example.com").status_code == 200
    assert device.post("/api/v1/auth/refresh/").status_code == 401
    assert sign_in(api, "person@example.com", password=NEW).status_code == 200
