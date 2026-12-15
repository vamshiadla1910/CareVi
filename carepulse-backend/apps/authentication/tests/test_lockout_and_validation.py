"""Lockout per account and IP address, client IP handling, and name / mobile validation."""
import pytest
from django.conf import settings
from django.test import RequestFactory

from apps.common.utils import client_ip
from apps.users.models import User

from .helpers import make_user, sign_in

pytestmark = pytest.mark.django_db

IP_A, IP_B, IP_C = "10.0.0.1", "10.0.0.2", "10.0.0.3"


def test_stranger_cannot_lock_out_the_real_user(api):
    make_user(email="ananya@example.com")
    for _ in range(settings.LOGIN_MAX_FAILURES):
        sign_in(api, "ananya@example.com", password="wrong-pass", REMOTE_ADDR=IP_A)
    assert sign_in(api, "ananya@example.com", REMOTE_ADDR=IP_A).status_code == 429  # attacker's address locked
    assert sign_in(api, "ananya@example.com", REMOTE_ADDR=IP_B).status_code == 200  # owner still gets in


def test_guessing_from_many_addresses_locks_the_account(api, settings):
    settings.LOGIN_MAX_FAILURES_PER_ACCOUNT = 6
    make_user(email="ananya@example.com")
    for _ in range(5):
        sign_in(api, "ananya@example.com", password="wrong-pass", REMOTE_ADDR=IP_A)
    sign_in(api, "ananya@example.com", password="wrong-pass", REMOTE_ADDR=IP_B)
    res = sign_in(api, "ananya@example.com", REMOTE_ADDR=IP_C)
    assert res.status_code == 429
    assert "Forgot password" in res.data["message"]


def test_forwarded_for_header_only_trusted_behind_proxy(settings):
    request = RequestFactory().get("/", HTTP_X_FORWARDED_FOR="6.6.6.6, 203.0.113.7", REMOTE_ADDR="10.0.0.5")
    settings.NUM_PROXIES = 0
    assert client_ip(request) == "10.0.0.5"  # header ignored: a client could fake it
    settings.NUM_PROXIES = 1
    assert client_ip(request) == "203.0.113.7"  # the address our proxy recorded, not the faked one


def _register(api, **overrides):
    payload = {"fullName": "Ananya Rao", "email": "ananya@example.com", "phone": "9876543210",
               "password": "Care-Pulse-2026", "confirmPassword": "Care-Pulse-2026", **overrides}
    return api.post("/api/v1/auth/register/", payload, format="json")


@pytest.mark.parametrize("name", ["అనన్య రావు", "अनन्या राव", "Mary-Ann D'Souza"])
def test_names_in_any_script_accepted(api, name):
    res = _register(api, fullName=name)
    assert res.status_code == 201, res.data
    assert User.objects.get(email="ananya@example.com").full_name == name


@pytest.mark.parametrize("name", ["Ananya123", "<script>", "-Ananya"])
def test_bad_names_rejected(api, name):
    assert _register(api, fullName=name).status_code == 400


@pytest.mark.parametrize("phone", ["abc 98765-43211 xyz", "98765#43211", "9876543211ext"])
def test_phone_with_junk_rejected(api, phone):
    res = _register(api, phone=phone)
    assert res.status_code == 400
    assert "phone" in res.data["errors"]


@pytest.mark.parametrize("phone", ["+91 (98765) 43211", "098765-43211", "98765 43211"])
def test_phone_common_formats_accepted(api, phone):
    assert _register(api, phone=phone).status_code == 201
    assert User.objects.get(email="ananya@example.com").phone == "+919876543211"
