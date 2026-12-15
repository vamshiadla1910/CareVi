"""Pytest fixtures shared by every app test and the end-to-end tests/ folder."""
import pytest
from django.core.cache import cache
from rest_framework.test import APIClient


@pytest.fixture(autouse=True)
def _clear_throttle_cache():
    cache.clear()
    yield
    cache.clear()


@pytest.fixture
def api():
    return APIClient()


@pytest.fixture
def register_patient(api):
    """Runs the real register flow and returns the request payload used."""

    def _register(phone="9876543210", email="ananya@example.com", password="Care-Pulse-2026"):
        payload = {"fullName": "Ananya Deshpande", "email": email, "phone": phone, "password": password,
                   "confirmPassword": password}
        res = api.post("/api/v1/auth/register/", payload, format="json")
        assert res.status_code == 201, res.data
        return payload

    return _register
