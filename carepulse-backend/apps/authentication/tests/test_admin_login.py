"""Admin portal sign-in and admin-only access."""
import pytest
from django.conf import settings
from rest_framework.test import APIClient

from apps.common.constants import Role

from .helpers import make_user, sign_in

pytestmark = pytest.mark.django_db

ADMIN_LOGIN = "/api/v1/auth/admin/login/"
ADMIN_CHECK = "/api/v1/auth/admin/check/"


@pytest.fixture
def accounts():
    return {
        "admin": make_user(Role.ADMIN, email="admin@example.com", phone="9876500010"),
        "patient": make_user(Role.PATIENT, email="patient@example.com", phone="9876500011"),
        "nurse": make_user(Role.NURSE, email="nurse@example.com", phone="9876500012"),
    }


def test_admin_login_succeeds_and_reaches_admin_endpoint(api, accounts):
    res = sign_in(api, "admin@example.com", path=ADMIN_LOGIN)
    assert res.status_code == 200, res.data
    assert res.data["user"]["role"] == "admin"
    assert settings.AUTH_COOKIE_ACCESS in res.cookies
    assert api.get(ADMIN_CHECK).status_code == 200


def test_admin_wrong_password_rejected(api, accounts):
    res = sign_in(api, "admin@example.com", password="wrong-password", path=ADMIN_LOGIN)
    assert res.status_code == 400
    assert settings.AUTH_COOKIE_ACCESS not in res.cookies


@pytest.mark.parametrize("who", ["patient", "nurse"])
def test_patient_and_nurse_refused_at_admin_login(api, accounts, who):
    res = sign_in(api, f"{who}@example.com", path=ADMIN_LOGIN)
    assert res.status_code == 403
    assert "administrators only" in res.data["message"]
    assert settings.AUTH_COOKIE_ACCESS not in res.cookies  # no session for them


@pytest.mark.parametrize("who", ["patient", "nurse"])
def test_patient_and_nurse_cannot_use_admin_endpoint(accounts, who):
    client = APIClient()
    assert sign_in(client, f"{who}@example.com").status_code == 200  # normal sign-in still works
    assert client.get(ADMIN_CHECK).status_code == 403


def test_admin_endpoint_requires_sign_in(api):
    assert api.get(ADMIN_CHECK).status_code in (401, 403)


def test_admin_logout_ends_session(api, accounts):
    sign_in(api, "admin@example.com", path=ADMIN_LOGIN)
    assert api.post("/api/v1/auth/logout/").status_code == 200
    assert api.get(ADMIN_CHECK).status_code in (401, 403)
