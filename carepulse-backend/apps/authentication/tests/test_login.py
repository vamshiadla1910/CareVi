"""Tests: registration, password login, OTP login, refresh, logout."""
import pytest
from django.conf import settings
from rest_framework.test import APIClient

from apps.audit.models import AuditLog
from apps.patients.models import PatientProfile
from apps.users.models import User

pytestmark = pytest.mark.django_db


def test_register_creates_patient_with_profile_and_audit(register_patient):
    register_patient()
    user = User.objects.get(email="ananya@example.com")
    assert user.role == "patient"
    assert user.phone == "+919876543210"
    assert user.is_phone_verified
    assert user.check_password("Care-Pulse-2026")
    assert PatientProfile.objects.filter(user=user).exists()
    assert AuditLog.objects.filter(action="user.registered", actor=user).exists()


def test_register_without_otp_is_refused(api):
    res = api.post("/api/v1/auth/register/", {
        "fullName": "Test User", "email": "t@example.com", "phone": "9876543210",
        "password": "Care-Pulse-2026", "confirmPassword": "Care-Pulse-2026"}, format="json")
    assert res.status_code == 400
    assert "verify your mobile" in res.data["message"]


def test_verification_token_is_bound_to_the_number(api, sent_otps):
    api.post("/api/v1/auth/otp/request/", {"phone": "9876543210", "purpose": "register"})
    token = api.post("/api/v1/auth/otp/verify/", {"phone": "9876543210", "purpose": "register",
                                                  "code": sent_otps["+919876543210"]}).data["verificationToken"]
    res = api.post("/api/v1/auth/register/", {
        "fullName": "Test User", "email": "t@example.com", "phone": "9123456789",
        "password": "Care-Pulse-2026", "confirmPassword": "Care-Pulse-2026",
        "verificationToken": token}, format="json")
    assert res.status_code == 400 and "does not match" in res.data["message"]


def test_weak_password_refused(api, sent_otps):
    api.post("/api/v1/auth/otp/request/", {"phone": "9876543210", "purpose": "register"})
    token = api.post("/api/v1/auth/otp/verify/", {"phone": "9876543210", "purpose": "register",
                                                  "code": sent_otps["+919876543210"]}).data["verificationToken"]
    res = api.post("/api/v1/auth/register/", {
        "fullName": "Test User", "email": "t@example.com", "phone": "9876543210",
        "password": "12345678", "confirmPassword": "12345678", "verificationToken": token}, format="json")
    assert res.status_code == 400
    assert "password" in res.data["errors"]


@pytest.mark.parametrize("identifier", ["ananya@example.com", "ANANYA@example.com", "9876543210",
                                        "+91 98765 43210"])
def test_password_login_by_email_or_phone(api, register_patient, identifier):
    register_patient()
    res = api.post("/api/v1/auth/login/", {"identifier": identifier, "password": "Care-Pulse-2026"})
    assert res.status_code == 200, res.data
    assert res.data["user"]["email"] == "ananya@example.com"
    assert res.data["user"]["phone"] == "+91 98765 43210"
    access = res.cookies[settings.AUTH_COOKIE_ACCESS]
    assert access["httponly"]
    assert "password" not in res.data["user"]


def test_wrong_password_and_lockout(api, register_patient):
    register_patient()
    for _ in range(settings.LOGIN_MAX_FAILURES):
        res = api.post("/api/v1/auth/login/", {"identifier": "ananya@example.com", "password": "wrong-pass"})
        assert res.status_code == 400
    # locked, even with the right password, and also when typing the phone number instead
    res = api.post("/api/v1/auth/login/", {"identifier": "9876543210", "password": "Care-Pulse-2026"})
    assert res.status_code == 429


def test_otp_login_signs_in(api, register_patient, sent_otps):
    register_patient()
    api.cookies.clear()
    assert api.post("/api/v1/auth/otp/request/", {"phone": "9876543210", "purpose": "login"}).status_code == 200
    res = api.post("/api/v1/auth/otp/verify/", {"phone": "9876543210", "purpose": "login",
                                                "code": sent_otps["+919876543210"]})
    assert res.status_code == 200
    assert res.data["user"]["role"] == "patient"
    assert api.get("/api/v1/auth/me/").status_code == 200


def test_me_requires_sign_in(api):
    assert api.get("/api/v1/auth/me/").status_code in (401, 403)


def test_me_patch_requires_csrf_token(api, register_patient):
    register_patient()
    client = APIClient(enforce_csrf_checks=True)
    csrf = client.get("/api/v1/auth/csrf/").cookies["csrftoken"].value
    login = client.post("/api/v1/auth/login/", {"identifier": "ananya@example.com",
                                                "password": "Care-Pulse-2026"}, HTTP_X_CSRFTOKEN=csrf)
    assert login.status_code == 200
    assert client.patch("/api/v1/auth/me/", {"fullName": "Ananya D"}, format="json").status_code == 403
    ok = client.patch("/api/v1/auth/me/", {"fullName": "Ananya D"}, format="json", HTTP_X_CSRFTOKEN=csrf)
    assert ok.status_code == 200 and ok.data["user"]["fullName"] == "Ananya D"


def test_refresh_and_logout(api, register_patient):
    register_patient()
    api.post("/api/v1/auth/login/", {"identifier": "ananya@example.com", "password": "Care-Pulse-2026",
                                     "rememberMe": True})
    old_refresh = api.cookies[settings.AUTH_COOKIE_REFRESH].value
    res = api.post("/api/v1/auth/refresh/")
    assert res.status_code == 200
    assert api.cookies[settings.AUTH_COOKIE_REFRESH].value != old_refresh  # rotated

    assert api.post("/api/v1/auth/logout/").status_code == 200
    assert api.get("/api/v1/auth/me/").status_code in (401, 403)

    # the old (rotated) refresh token can never be reused
    api.cookies[settings.AUTH_COOKIE_REFRESH] = old_refresh
    assert api.post("/api/v1/auth/refresh/").status_code == 401
