"""Forgot password, reset by emailed link, and change password while signed in."""
import pytest
from django.conf import settings
from django.core import mail
from rest_framework.test import APIClient

from .helpers import PASSWORD, link_params, make_user, sign_in

pytestmark = pytest.mark.django_db

FORGOT = "/api/v1/auth/password/forgot/"
RESET = "/api/v1/auth/password/reset/"
CHANGE = "/api/v1/auth/password/change/"
NEW_PASSWORD = "Fresh-Start-2027"


@pytest.fixture
def patient():
    return make_user(email="ananya@example.com", phone="9876543210")


def test_forgot_password_same_answer_for_known_and_unknown(api, patient):
    known = api.post(FORGOT, {"identifier": "9876543210"}, format="json")
    unknown = api.post(FORGOT, {"identifier": "nobody@example.com"}, format="json")
    assert known.status_code == unknown.status_code == 200
    assert known.data["message"] == unknown.data["message"]
    assert len(mail.outbox) == 1  # only the real account gets an email
    assert mail.outbox[0].to == ["ananya@example.com"]
    assert f"{settings.FRONTEND_URL}/reset-password?uid=" in mail.outbox[0].body


def test_reset_password_by_link_ends_old_sessions_and_link_works_once(patient):
    device = APIClient()
    sign_in(device, "ananya@example.com")
    old_refresh = device.cookies[settings.AUTH_COOKIE_REFRESH].value

    api = APIClient()
    api.post(FORGOT, {"identifier": "ananya@example.com"}, format="json")
    uid, token = link_params(mail.outbox[0].body)
    body = {"uid": uid, "token": token, "password": NEW_PASSWORD, "confirmPassword": NEW_PASSWORD}
    res = api.post(RESET, body, format="json")
    assert res.status_code == 200, res.data

    assert sign_in(api, "ananya@example.com", password=NEW_PASSWORD).status_code == 200
    assert sign_in(APIClient(), "ananya@example.com", password=PASSWORD).status_code == 400

    device.cookies[settings.AUTH_COOKIE_REFRESH] = old_refresh
    assert device.post("/api/v1/auth/refresh/").status_code == 401  # other device signed out

    again = api.post(RESET, {**body, "password": "Another-One-2028", "confirmPassword": "Another-One-2028"},
                     format="json")
    assert again.status_code == 400  # link already used


def test_reset_password_rejects_bad_link_and_weak_password(api, patient):
    bad = {"uid": "bm90LWEtdXNlcg", "token": "abc-123", "password": NEW_PASSWORD, "confirmPassword": NEW_PASSWORD}
    assert api.post(RESET, bad, format="json").status_code == 400

    api.post(FORGOT, {"identifier": "ananya@example.com"}, format="json")
    uid, token = link_params(mail.outbox[0].body)
    weak = api.post(RESET, {"uid": uid, "token": token, "password": "12345678", "confirmPassword": "12345678"},
                    format="json")
    assert weak.status_code == 400
    assert "password" in weak.data["errors"]


def test_reset_password_clears_lockout(api, patient):
    for _ in range(settings.LOGIN_MAX_FAILURES):
        sign_in(api, "ananya@example.com", password="wrong-pass")
    assert sign_in(api, "ananya@example.com").status_code == 429

    api.post(FORGOT, {"identifier": "ananya@example.com"}, format="json")
    uid, token = link_params(mail.outbox[0].body)
    api.post(RESET, {"uid": uid, "token": token, "password": NEW_PASSWORD, "confirmPassword": NEW_PASSWORD},
             format="json")
    assert sign_in(api, "ananya@example.com", password=NEW_PASSWORD).status_code == 200


def test_change_password(patient):
    other_device = APIClient()
    sign_in(other_device, "ananya@example.com")

    api = APIClient()
    sign_in(api, "ananya@example.com")
    wrong = api.post(CHANGE, {"currentPassword": "nope-nope", "newPassword": NEW_PASSWORD,
                              "confirmPassword": NEW_PASSWORD}, format="json")
    assert wrong.status_code == 400

    res = api.post(CHANGE, {"currentPassword": PASSWORD, "newPassword": NEW_PASSWORD,
                            "confirmPassword": NEW_PASSWORD}, format="json")
    assert res.status_code == 200, res.data
    assert api.get("/api/v1/auth/me/").status_code == 200  # this device stays signed in
    assert api.post("/api/v1/auth/refresh/").status_code == 200
    assert other_device.post("/api/v1/auth/refresh/").status_code == 401  # other devices signed out
    assert sign_in(APIClient(), "ananya@example.com", password=NEW_PASSWORD).status_code == 200


def test_change_password_requires_sign_in(api):
    res = api.post(CHANGE, {"currentPassword": PASSWORD, "newPassword": NEW_PASSWORD,
                            "confirmPassword": NEW_PASSWORD}, format="json")
    assert res.status_code in (401, 403)
