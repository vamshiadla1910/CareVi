"""Profile update, refresh, logout, and deactivated accounts."""
import pytest
from django.conf import settings

from apps.authentication.tests.helpers import make_user, sign_in

pytestmark = pytest.mark.django_db

ME = "/api/v1/auth/me/"


@pytest.fixture
def signed_in(api):
    user = make_user(email="ananya@example.com", phone="9876543210", full_name="Ananya Rao")
    assert sign_in(api, "ananya@example.com").status_code == 200
    return user


def test_me_returns_profile_without_password(api, signed_in):
    res = api.get(ME)
    assert res.status_code == 200
    assert res.data["user"]["email"] == "ananya@example.com"
    assert res.data["user"]["phone"] == "+91 98765 43210"
    assert "password" not in res.data["user"]


def test_patch_me_updates_name(api, signed_in):
    res = api.patch(ME, {"fullName": "  Ananya   Deshpande "}, format="json")
    assert res.status_code == 200
    assert res.data["user"]["fullName"] == "Ananya Deshpande"
    signed_in.refresh_from_db()
    assert signed_in.full_name == "Ananya Deshpande"


def test_patch_me_accepts_telugu_name_and_rejects_digits(api, signed_in):
    assert api.patch(ME, {"fullName": "అనన్య రావు"}, format="json").status_code == 200
    assert api.patch(ME, {"fullName": "Ananya 123"}, format="json").status_code == 400


def test_patch_me_cannot_change_email_or_phone(api, signed_in):
    api.patch(ME, {"email": "other@example.com", "phone": "9123456789"}, format="json")
    signed_in.refresh_from_db()
    assert signed_in.email == "ananya@example.com"
    assert signed_in.phone == "+919876543210"


def test_refresh_keeps_session_and_logout_ends_it(api, signed_in):
    assert api.post("/api/v1/auth/refresh/").status_code == 200
    assert api.get(ME).status_code == 200
    assert api.post("/api/v1/auth/logout/").status_code == 200
    assert api.get(ME).status_code in (401, 403)
    assert api.post("/api/v1/auth/refresh/").status_code == 401


def test_deactivated_user_is_signed_out_and_cannot_sign_in(api, signed_in):
    signed_in.is_active = False
    signed_in.save(update_fields=["is_active"])
    assert api.get(ME).status_code in (401, 403)
    assert api.post("/api/v1/auth/refresh/").status_code == 401
    assert sign_in(api, "ananya@example.com").status_code == 400


def test_session_cookies_are_httponly(api, signed_in):
    res = sign_in(api, "ananya@example.com")
    assert res.cookies[settings.AUTH_COOKIE_ACCESS]["httponly"]
    assert res.cookies[settings.AUTH_COOKIE_REFRESH]["httponly"]
