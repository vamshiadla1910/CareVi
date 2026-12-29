"""Separate administrator credentials, cookies, profile data, and history."""
import base64

import pytest
from django.conf import settings
from django.db import DatabaseError, transaction
from rest_framework.test import APIClient

from apps.users.models import AdminHistory, AdminProfile, PatientHistory, User

from .helpers import PASSWORD, make_user, sign_in

pytestmark = pytest.mark.django_db

ADMIN_LOGIN = "/api/v1/auth/admin/login/"
ADMIN_ME = "/api/v1/auth/admin/me/"
ADMIN_CHECK = "/api/v1/auth/admin/check/"
PATIENT_ME = "/api/v1/auth/me/"


def test_admin_login_uses_separate_cookie_and_stores_only_session_ids():
    admin = make_user("admin", email="admin@example.com", phone="9876500010")
    client = APIClient()

    response = sign_in(client, admin.email, path=ADMIN_LOGIN)

    assert response.status_code == 200
    assert response.data["user"]["role"] == "admin"
    assert settings.ADMIN_AUTH_COOKIE_ACCESS in response.cookies
    assert settings.AUTH_COOKIE_ACCESS not in response.cookies
    assert client.get(ADMIN_CHECK).status_code == 200
    admin.refresh_from_db()
    session = admin.sessions[0]
    assert set(session) == {"token_id", "created", "expiry", "revoked"}
    raw_tokens = (
        response.cookies[settings.ADMIN_AUTH_COOKIE_ACCESS].value,
        response.cookies[settings.ADMIN_AUTH_COOKIE_REFRESH].value,
    )
    assert all(raw_token not in str(admin.sessions) for raw_token in raw_tokens)
    assert AdminHistory.objects.filter(account=admin, action="login_success").exists(), list(
        AdminHistory.objects.values("account_id", "action")
    )


def test_unknown_and_wrong_admin_credentials_have_the_same_response():
    admin = make_user("admin", email="admin@example.com", phone="9876500010")
    wrong = sign_in(APIClient(), admin.email, password="wrong-password", path=ADMIN_LOGIN)
    unknown = sign_in(APIClient(), "missing@example.com", path=ADMIN_LOGIN)

    assert wrong.status_code == unknown.status_code == 400
    assert wrong.data["message"] == unknown.data["message"]
    admin.refresh_from_db()
    assert admin.login_attempts[-1]["success"] is False
    assert len(admin.login_attempts) == 1
    assert AdminHistory.objects.filter(account=admin, action="login_failed").exists(), list(
        AdminHistory.objects.values("account_id", "action")
    )
    assert AdminHistory.objects.filter(account__isnull=True, action="login_failed").exists()


def test_identical_patient_and_admin_contacts_keep_auth_and_profile_data_separate():
    patient = make_user(email="shared@example.com", phone="9876500001", full_name="Patient Name")
    admin = make_user("admin", email="shared@example.com", phone="9876500001", full_name="Admin Name")
    client = APIClient()

    patient_login = sign_in(client, patient.email)
    admin_login = sign_in(client, admin.email, path=ADMIN_LOGIN)

    assert patient_login.status_code == admin_login.status_code == 200
    assert client.get(PATIENT_ME).data["user"]["fullName"] == "Patient Name"
    assert client.get(ADMIN_ME).data["user"]["fullName"] == "Admin Name"
    assert client.patch(
        ADMIN_ME,
        {"fullName": "Changed Admin", "email": "changed@example.com", "phone": "9876500099",
         "currentPassword": PASSWORD},
        format="json",
    ).status_code == 200

    patient.refresh_from_db()
    admin.refresh_from_db()
    assert (patient.full_name, patient.email, patient.phone) == (
        "Patient Name", "shared@example.com", "+919876500001",
    )
    assert (admin.full_name, admin.email, admin.phone) == (
        "Changed Admin", "changed@example.com", "+919876500099",
    )
    assert User.objects.filter(email="shared@example.com").count() == 1
    assert AdminProfile.objects.filter(email="changed@example.com").count() == 1
    assert {row.field_name for row in AdminHistory.objects.filter(account=admin)} >= {
        "full_name", "email", "phone",
    }
    assert not PatientHistory.objects.filter(
        account=patient, field_name__in=("full_name", "email", "phone"),
    ).exists()


def test_admin_and_patient_tokens_are_not_accepted_by_the_other_auth_api():
    patient = make_user(email="patient@example.com", phone="9876500001")
    admin = make_user("admin", email="admin@example.com", phone="9876500002")
    patient_client = APIClient()
    admin_client = APIClient()
    sign_in(patient_client, patient.email)
    sign_in(admin_client, admin.email, path=ADMIN_LOGIN)

    assert patient_client.get(ADMIN_ME).status_code in (401, 403)
    assert admin_client.get(PATIENT_ME).status_code in (401, 403)
    assert patient_client.get(ADMIN_CHECK).status_code in (401, 403)
    assert admin_client.get(ADMIN_CHECK).status_code == 200


def test_admin_password_and_logout_history_never_contains_password_values():
    admin = make_user("admin", email="admin@example.com", phone="9876500010")
    client = APIClient()
    sign_in(client, admin.email, path=ADMIN_LOGIN)

    failed = client.post(
        "/api/v1/auth/admin/password/change/",
        {"currentPassword": "wrong-password", "newPassword": "New-Care-2027",
         "confirmPassword": "New-Care-2027"},
        format="json",
    )
    assert failed.status_code == 400
    failed_event = AdminHistory.objects.get(account=admin, action="password_change_failed")
    assert failed_event.old_value == failed_event.new_value == ""

    changed = client.post(
        "/api/v1/auth/admin/password/change/",
        {"currentPassword": PASSWORD, "newPassword": "New-Care-2027",
         "confirmPassword": "New-Care-2027"},
        format="json",
    )
    assert changed.status_code == 200
    assert AdminHistory.objects.filter(account=admin, action="password_changed").exists()
    events = AdminHistory.objects.filter(account=admin, field_name="password")
    assert all(not row.old_value and not row.new_value for row in events)
    assert client.post("/api/v1/auth/admin/logout/").status_code == 200
    assert AdminHistory.objects.filter(account=admin, action="logout").exists()


def test_admin_contact_change_requires_password_and_photo_history_has_no_image_data():
    admin = make_user("admin", email="admin@example.com", phone="9876500010")
    client = APIClient()
    sign_in(client, admin.email, path=ADMIN_LOGIN)
    image = "data:image/png;base64," + base64.b64encode(
        b"\x89PNG\r\n\x1a\n" + b"\x00" * 200
    ).decode()

    rejected = client.patch(
        ADMIN_ME,
        {"email": "new@example.com", "currentPassword": "wrong-password"},
        format="json",
    )
    assert rejected.status_code == 400
    admin.refresh_from_db()
    assert admin.email == "admin@example.com"
    assert AdminHistory.objects.filter(account=admin, action="profile_update_failed").exists()

    assert client.patch(ADMIN_ME, {"avatar": image}, format="json").status_code == 200
    assert client.patch(ADMIN_ME, {"avatar": ""}, format="json").status_code == 200
    photo_events = AdminHistory.objects.filter(account=admin, field_name="avatar").order_by("created_at")
    assert [(event.action, event.old_value, event.new_value) for event in photo_events] == [
        ("photo_changed", "", "photo"),
        ("photo_removed", "photo", "removed"),
    ]
    assert all(image not in event.old_value + event.new_value for event in photo_events)


def test_account_history_rejects_update_and_delete():
    admin = make_user("admin", email="admin@example.com", phone="9876500010")
    client = APIClient()
    sign_in(client, admin.email, path=ADMIN_LOGIN)
    event = AdminHistory.objects.get(account=admin, action="login_success")

    with pytest.raises(DatabaseError):
        with transaction.atomic():
            AdminHistory.objects.filter(pk=event.pk).update(action="changed")
    with pytest.raises(DatabaseError):
        with transaction.atomic():
            event.delete()
