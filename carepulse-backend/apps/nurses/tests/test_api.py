"""Admins create nurse accounts; the nurse sets a password from the emailed link and signs in."""
import pytest
from django.core import mail
from rest_framework.test import APIClient

from apps.authentication.tests.helpers import link_params, make_user, sign_in
from apps.common.constants import Role
from apps.nurses.models import NurseProfile
from apps.users.models import User

pytestmark = pytest.mark.django_db

NURSES = "/api/v1/nurses/"
NURSE = {"fullName": "Sunita Patel", "email": "Sunita@Example.com", "phone": "9123456780",
         "experience": "5 Years", "specialization": "ICU & Critical Care", "city": "Hyderabad",
         "preferredShift": "Night Shift", "registrationNumber": "INC-12345"}


@pytest.fixture
def admin_client():
    make_user(Role.ADMIN, email="admin@example.com", phone="9876500010")
    client = APIClient()
    assert sign_in(client, "admin@example.com", path="/api/v1/auth/admin/login/").status_code == 200
    client.defaults["HTTP_X_CAREVI_ACCOUNT"] = "admin"
    return client


def test_admin_creates_nurse_who_sets_password_and_signs_in(admin_client):
    res = admin_client.post(NURSES, NURSE, format="json")
    assert res.status_code == 201, res.data
    assert res.data["emailSent"] is True
    assert res.data["nurse"]["hasPassword"] is False

    user = User.objects.get(email="sunita@example.com")
    assert user.role == Role.NURSE and user.phone == "+919123456780"
    assert not user.has_usable_password()
    profile = NurseProfile.objects.get(user=user)
    assert profile.city == "Hyderabad" and profile.specialization == "ICU & Critical Care"

    assert mail.outbox[0].to == ["sunita@example.com"]
    assert "Set your CarePulse password" in mail.outbox[0].subject
    uid, token = link_params(mail.outbox[0].body)
    nurse = APIClient()
    set_pw = nurse.post("/api/v1/auth/password/reset/", {"uid": uid, "token": token, "password": "Night-Shift-2027",
                                                          "confirmPassword": "Night-Shift-2027"}, format="json")
    assert set_pw.status_code == 200, set_pw.data
    login = sign_in(nurse, "9123456780", password="Night-Shift-2027")
    assert login.status_code == 200
    assert login.data["user"]["role"] == "nurse"


def test_admin_lists_nurses(admin_client):
    admin_client.post(NURSES, NURSE, format="json")
    res = admin_client.get(NURSES)
    assert res.status_code == 200
    assert res.data["count"] == 1
    assert res.data["nurses"][0]["fullName"] == "Sunita Patel"


def test_duplicate_mobile_or_email_refused(admin_client):
    make_user(email="taken@example.com", phone="9123456780")
    res = admin_client.post(NURSES, NURSE, format="json")
    assert res.status_code == 400
    assert "mobile" in res.data["message"]
    assert not User.objects.filter(email="sunita@example.com").exists()


@pytest.mark.parametrize("role", [Role.PATIENT, Role.NURSE])
def test_only_admins_can_create_or_list_nurses(role):
    make_user(role, email="someone@example.com", phone="9876500020")
    client = APIClient()
    sign_in(client, "someone@example.com")
    assert client.post(NURSES, NURSE, format="json").status_code in (401, 403)
    assert client.get(NURSES).status_code in (401, 403)
    assert not User.objects.filter(email="sunita@example.com").exists()


def test_signed_out_cannot_create_nurse(api):
    assert api.post(NURSES, NURSE, format="json").status_code in (401, 403)
