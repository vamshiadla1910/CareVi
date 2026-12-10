"""Tests: OTP request and verification rules."""
from datetime import timedelta

import pytest
from django.utils import timezone

from apps.authentication.models import OTPCode

pytestmark = pytest.mark.django_db
URL_REQ = "/api/v1/auth/otp/request/"
URL_VERIFY = "/api/v1/auth/otp/verify/"


def test_demo_provider_prints_otp_in_terminal(api, capsys, settings):
    settings.OTP_PROVIDER = "demo"
    res = api.post(URL_REQ, {"phone": "+91 98765 43210", "purpose": "register"})
    assert res.status_code == 200
    assert res.data["demo"] is True
    out = capsys.readouterr().out
    assert "DEMO OTP" in out and "+919876543210" in out


def test_code_is_stored_hashed_never_plain(api, sent_otps):
    api.post(URL_REQ, {"phone": "9876543210", "purpose": "register"})
    otp = OTPCode.objects.get()
    assert sent_otps["+919876543210"] not in otp.code_hash
    assert len(otp.code_hash) == 64


def test_invalid_phone_rejected(api, sent_otps):
    res = api.post(URL_REQ, {"phone": "12345", "purpose": "register"})
    assert res.status_code == 400
    assert "valid 10-digit" in res.data["message"]


def test_resend_cooldown(api, sent_otps):
    api.post(URL_REQ, {"phone": "9876543210", "purpose": "register"})
    res = api.post(URL_REQ, {"phone": "9876543210", "purpose": "register"})
    assert res.status_code == 429
    assert "wait" in res.data["message"]


def test_wrong_code_counts_attempts_then_locks(api, sent_otps, settings):
    api.post(URL_REQ, {"phone": "9876543210", "purpose": "register"})
    good = sent_otps["+919876543210"]
    bad = "000000" if good != "000000" else "111111"
    for left in range(settings.OTP_MAX_ATTEMPTS - 1, 0, -1):
        res = api.post(URL_VERIFY, {"phone": "9876543210", "purpose": "register", "code": bad})
        assert res.status_code == 400 and f"{left} attempt" in res.data["message"]
    assert api.post(URL_VERIFY, {"phone": "9876543210", "purpose": "register", "code": bad}).status_code == 429
    # even the right code no longer works
    assert api.post(URL_VERIFY, {"phone": "9876543210", "purpose": "register", "code": good}).status_code == 429


def test_expired_code_rejected(api, sent_otps):
    api.post(URL_REQ, {"phone": "9876543210", "purpose": "register"})
    OTPCode.objects.update(expires_at=timezone.now() - timedelta(seconds=1))
    res = api.post(URL_VERIFY, {"phone": "9876543210", "purpose": "register", "code": sent_otps["+919876543210"]})
    assert res.status_code == 400 and "expired" in res.data["message"]


def test_code_works_only_once(api, sent_otps):
    api.post(URL_REQ, {"phone": "9876543210", "purpose": "register"})
    body = {"phone": "9876543210", "purpose": "register", "code": sent_otps["+919876543210"]}
    assert api.post(URL_VERIFY, body).status_code == 200
    assert api.post(URL_VERIFY, body).status_code == 400


def test_new_request_invalidates_previous_code(api, sent_otps):
    api.post(URL_REQ, {"phone": "9876543210", "purpose": "register"})
    first = sent_otps["+919876543210"]
    OTPCode.objects.update(created_at=timezone.now() - timedelta(minutes=2))
    api.post(URL_REQ, {"phone": "9876543210", "purpose": "register"})
    if first != sent_otps["+919876543210"]:
        res = api.post(URL_VERIFY, {"phone": "9876543210", "purpose": "register", "code": first})
        assert res.status_code == 400


def test_register_otp_refused_for_existing_number(api, register_patient):
    register_patient()
    res = api.post(URL_REQ, {"phone": "9876543210", "purpose": "register"})
    assert res.status_code == 400 and "already registered" in res.data["message"]


def test_login_otp_refused_for_unknown_number(api, sent_otps):
    res = api.post(URL_REQ, {"phone": "9876543210", "purpose": "login"})
    assert res.status_code == 400 and "register first" in res.data["message"]
