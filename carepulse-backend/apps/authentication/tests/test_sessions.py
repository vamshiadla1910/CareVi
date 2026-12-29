"""JWT sessions: access + refresh tokens in HttpOnly cookies, rotation, and immediate sign-out everywhere."""
import pytest
from rest_framework.test import APIClient

from .helpers import PASSWORD, make_user, sign_in

pytestmark = pytest.mark.django_db

ME = "/api/v1/auth/me/"
REFRESH = "/api/v1/auth/refresh/"
EMAIL = "patient@example.com"


def signed_in():
    client = APIClient()
    assert sign_in(client, EMAIL).status_code == 200
    return client


def with_refresh_cookie(token):
    client = APIClient()
    client.cookies["cp_refresh"] = token
    return client


def test_password_is_stored_as_a_salted_hash():
    first, second = make_user(), make_user(email="b@example.com", phone="9876500002")
    assert PASSWORD not in first.password and "$" in first.password
    assert first.password != second.password  # same password, different salt
    assert first.check_password(PASSWORD)


def test_tokens_are_httponly_cookies_and_never_in_the_response_body():
    make_user()
    res = sign_in(APIClient(), EMAIL)
    access, refresh = res.cookies["cp_access"], res.cookies["cp_refresh"]
    assert access["httponly"] and refresh["httponly"]
    assert access["path"] == "/" and refresh["path"] == "/api/v1/auth/"
    assert access.value not in str(res.data) and refresh.value not in str(res.data)


def test_refresh_token_works_once_then_is_replaced():
    make_user()
    client = signed_in()
    old = client.cookies["cp_refresh"].value
    assert client.post(REFRESH).status_code == 200
    assert client.cookies["cp_refresh"].value != old
    assert client.get(ME).status_code == 200
    assert with_refresh_cookie(old).post(REFRESH).status_code == 401  # a copied old token is useless


@pytest.mark.parametrize("token", ["", "not-a-token"])
def test_refresh_without_a_valid_token_is_401(token):
    assert with_refresh_cookie(token).post(REFRESH).status_code == 401


def test_changing_the_password_signs_out_other_devices_immediately():
    make_user()
    laptop, phone = signed_in(), signed_in()
    res = laptop.post("/api/v1/auth/password/change/", {
        "currentPassword": PASSWORD, "newPassword": "New-Care-2027", "confirmPassword": "New-Care-2027"}, format="json")
    assert res.status_code == 200, res.data
    assert laptop.get(ME).status_code == 200
    assert phone.get(ME).status_code == 401  # its 15-minute access token stops working at once
    assert phone.post(REFRESH).status_code == 401


def test_switched_off_or_deleted_account_cannot_continue():
    user = make_user()
    client = signed_in()
    user.is_active = False
    user.save()
    assert client.get(ME).status_code == 401
    assert client.post(REFRESH).status_code == 401


def test_refresh_for_a_deactivated_account_is_401_not_a_crash():
    user = make_user()
    token = signed_in().cookies["cp_refresh"].value
    user.is_active = False
    user.save(update_fields=["is_active"])
    assert with_refresh_cookie(token).post(REFRESH).status_code == 401
