"""Forgot password, reset by emailed link, and change password while signed in."""
import pytest
from django.conf import settings
from django.core import mail
from rest_framework.test import APIClient

from apps.common.constants import Role
from apps.nurses.models import account_email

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
    known = api.post(FORGOT, {"email": "ananya@example.com"}, format="json")
    unknown = api.post(FORGOT, {"email": "nobody@example.com"}, format="json")
    assert known.status_code == unknown.status_code == 200
    assert known.data["message"] == unknown.data["message"]
    assert len(mail.outbox) == 1  # only the real account gets an email
    assert mail.outbox[0].to == ["ananya@example.com"]
    assert f"{settings.FRONTEND_URL}/reset-password?uid=" in mail.outbox[0].body


def test_email_only_password_reset_endpoint_is_removed(api, patient):
    response = api.post(
        "/api/v1/auth/forgot-password/",
        {"email": patient.email, "new_password": NEW_PASSWORD, "confirm_password": NEW_PASSWORD},
        format="json",
    )
    assert response.status_code == 404
    patient.refresh_from_db()
    assert patient.check_password(PASSWORD)


def test_reset_password_by_link_ends_old_sessions_and_link_works_once(patient):
    device = APIClient()
    sign_in(device, "ananya@example.com")
    old_refresh = device.cookies[settings.AUTH_COOKIE_REFRESH].value

    api = APIClient()
    api.post(FORGOT, {"email": "ananya@example.com"}, format="json")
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


def test_nurse_password_reset_uses_separate_nurse_credentials():
    nurse = make_user(
        role=Role.NURSE,
        email="nurse@example.com",
        phone="9876543211",
        full_name="Test Nurse",
    )
    assert not nurse.has_usable_password()
    assert nurse.nurse_credentials.email == account_email(nurse)
    assert nurse.nurse_credentials.password != PASSWORD
    assert nurse.nurse_credentials.check_password(PASSWORD)

    api = APIClient()
    api.post(FORGOT, {"email": account_email(nurse)}, format="json")
    uid, token = link_params(mail.outbox[-1].body)
    response = api.post(
        RESET,
        {"uid": uid, "token": token, "password": NEW_PASSWORD, "confirmPassword": NEW_PASSWORD},
        format="json",
    )

    assert response.status_code == 200, response.data
    nurse.refresh_from_db()
    nurse.nurse_credentials.refresh_from_db()
    assert not nurse.has_usable_password()
    assert nurse.nurse_credentials.check_password(NEW_PASSWORD)
    assert sign_in(APIClient(), account_email(nurse), password=NEW_PASSWORD).status_code == 200
    assert sign_in(APIClient(), account_email(nurse), password=PASSWORD).status_code == 400


def test_reset_password_rejects_bad_link_and_weak_password(api, patient):
    bad = {"uid": "bm90LWEtdXNlcg", "token": "abc-123", "password": NEW_PASSWORD, "confirmPassword": NEW_PASSWORD}
    assert api.post(RESET, bad, format="json").status_code == 400

    api.post(FORGOT, {"email": "ananya@example.com"}, format="json")
    uid, token = link_params(mail.outbox[0].body)
    weak = api.post(RESET, {"uid": uid, "token": token, "password": "12345678", "confirmPassword": "12345678"},
                    format="json")
    assert weak.status_code == 400
    assert "password" in weak.data["errors"]


def test_reset_password_clears_lockout(api, patient):
    for _ in range(settings.LOGIN_MAX_FAILURES):
        sign_in(api, "ananya@example.com", password="wrong-pass")
    assert sign_in(api, "ananya@example.com").status_code == 429

    api.post(FORGOT, {"email": "ananya@example.com"}, format="json")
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


# ---- email-link reset: the API names from the spec, expiry, one use -----------------------------

def _reset_link_for(email):
    APIClient().post(FORGOT, {"email": email}, format="json")
    return link_params(mail.outbox[-1].body)


def test_forgot_accepts_email_field_and_gives_the_spec_message(api, patient):
    known = api.post(FORGOT, {"email": "ananya@example.com"}, format="json")
    unknown = api.post(FORGOT, {"email": "nobody@example.com"}, format="json")
    assert known.data["message"] == unknown.data["message"] == "If that account exists, we sent a password reset link."
    assert len(mail.outbox) == 1 and mail.outbox[0].subject == "Reset your CarePulse password"
    assert "expires in 1 hour" in mail.outbox[0].body


def test_forgot_rejects_an_invalid_email(api):
    res = api.post(FORGOT, {"email": "not-an-email"}, format="json")
    assert res.status_code == 400 and "email" in res.data["errors"]
    assert api.post(FORGOT, {}, format="json").status_code == 400
    assert api.post(FORGOT, {"identifier": "ananya@example.com"}, format="json").status_code == 400


def test_reset_with_spec_field_names_old_password_fails_new_works(patient):
    uid, token = _reset_link_for("ananya@example.com")
    res = APIClient().post(RESET, {"uid": uid, "token": token, "new_password": NEW_PASSWORD,
                                   "confirm_password": NEW_PASSWORD}, format="json")
    assert res.status_code == 200, res.data
    assert sign_in(APIClient(), "ananya@example.com", PASSWORD).status_code == 400   # old password fails
    assert sign_in(APIClient(), "ananya@example.com", NEW_PASSWORD).status_code == 200  # new one works
    # The same link cannot be used again
    again = APIClient().post(RESET, {"uid": uid, "token": token, "new_password": "Another-Pass-2028",
                                     "confirm_password": "Another-Pass-2028"}, format="json")
    assert again.status_code == 400


def test_reset_link_expires_after_one_hour(patient, monkeypatch):
    from datetime import datetime, timedelta

    from apps.authentication.services import reset_link_token_generator

    uid, token = _reset_link_for("ananya@example.com")
    later = datetime.now() + timedelta(seconds=settings.PASSWORD_RESET_LINK_TIMEOUT + 60)
    monkeypatch.setattr(reset_link_token_generator, "_now", lambda: later)
    res = APIClient().post(RESET, {"uid": uid, "token": token, "new_password": NEW_PASSWORD,
                                   "confirm_password": NEW_PASSWORD}, format="json")
    assert res.status_code == 400
    assert "invalid or has expired" in res.data["message"]
    assert sign_in(APIClient(), "ananya@example.com", PASSWORD).status_code == 200  # password unchanged


def test_reset_mismatched_confirmation_is_rejected(patient):
    uid, token = _reset_link_for("ananya@example.com")
    res = APIClient().post(RESET, {"uid": uid, "token": token, "new_password": NEW_PASSWORD,
                                   "confirm_password": NEW_PASSWORD + "x"}, format="json")
    assert res.status_code == 400 and "confirmPassword" in res.data["errors"]


def test_three_day_new_account_token_does_not_work_for_an_existing_password(patient):
    """Only accounts without a password (new nurses) accept the long-lived "set your first password" link."""
    from django.contrib.auth.tokens import default_token_generator
    from django.utils.encoding import force_bytes
    from django.utils.http import urlsafe_base64_encode

    uid = urlsafe_base64_encode(force_bytes(str(patient.pk)))
    token = default_token_generator.make_token(patient)
    res = APIClient().post(RESET, {"uid": uid, "token": token, "new_password": NEW_PASSWORD,
                                   "confirm_password": NEW_PASSWORD}, format="json")
    assert res.status_code == 400


def test_reset_is_audited_and_token_never_logged(patient):
    from apps.audit.models import AuditLog

    uid, token = _reset_link_for("ananya@example.com")
    APIClient().post(RESET, {"uid": uid, "token": token, "new_password": NEW_PASSWORD,
                             "confirm_password": NEW_PASSWORD}, format="json")
    log = AuditLog.objects.get(action="auth.password_reset")
    assert token not in str(log.metadata) and NEW_PASSWORD not in str(log.metadata)


def test_change_password_with_spec_field_names_and_refresh_still_works(patient):
    client = APIClient()
    assert sign_in(client, "ananya@example.com").status_code == 200
    res = client.post(CHANGE, {"current_password": PASSWORD, "new_password": NEW_PASSWORD,
                               "confirm_password": NEW_PASSWORD}, format="json")
    assert res.status_code == 200, res.data
    # This device got a fresh session: refresh and /me still work
    assert client.post("/api/v1/auth/refresh/").status_code == 200
    assert client.get("/api/v1/auth/me/").status_code == 200
    assert sign_in(APIClient(), "ananya@example.com", NEW_PASSWORD).status_code == 200
