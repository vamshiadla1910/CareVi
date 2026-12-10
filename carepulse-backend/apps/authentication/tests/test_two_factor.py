"""Tests: the 2Factor SMS provider (network calls are mocked)."""
import io
import json

import pytest
from django.core.exceptions import ImproperlyConfigured

from apps.notifications.channels import sms


class _FakeResponse(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False


def test_2factor_builds_url_and_sends(monkeypatch, settings):
    settings.OTP_PROVIDER = "2factor"
    settings.TWOFACTOR_API_KEY = "test-key"
    settings.TWOFACTOR_OTP_TEMPLATE = "OTP1"
    calls = []

    def fake_urlopen(url, timeout):
        calls.append(url)
        return _FakeResponse(json.dumps({"Status": "Success", "Details": "session-1"}).encode())

    monkeypatch.setattr(sms.urllib.request, "urlopen", fake_urlopen)
    sms.send_otp_sms("+919876543210", "123456", "login")
    assert calls == ["https://2factor.in/API/V1/test-key/SMS/919876543210/123456/OTP1"]


def test_2factor_failure_raises(monkeypatch, settings):
    settings.OTP_PROVIDER = "2factor"
    settings.TWOFACTOR_API_KEY = "test-key"
    monkeypatch.setattr(sms.urllib.request, "urlopen", lambda url, timeout: _FakeResponse(
        json.dumps({"Status": "Error", "Details": "Invalid API key"}).encode()))
    with pytest.raises(sms.SMSDeliveryError):
        sms.send_otp_sms("+919876543210", "123456", "login")


def test_2factor_requires_api_key(settings):
    settings.OTP_PROVIDER = "2factor"
    settings.TWOFACTOR_API_KEY = ""
    with pytest.raises(ImproperlyConfigured):
        sms.send_otp_sms("+919876543210", "123456", "login")


@pytest.mark.django_db
def test_failed_sms_returns_502_and_keeps_no_code(api, monkeypatch):
    def boom(phone, code, purpose):
        raise sms.SMSDeliveryError("down")

    monkeypatch.setattr("apps.authentication.services.send_otp_sms", boom)
    res = api.post("/api/v1/auth/otp/request/", {"phone": "9876543210", "purpose": "register"})
    assert res.status_code == 502
    from apps.authentication.models import OTPCode
    assert not OTPCode.objects.exists()
