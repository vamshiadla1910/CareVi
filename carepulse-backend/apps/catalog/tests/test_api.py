"""The public list of active services, used by the booking form."""
import pytest
from rest_framework.test import APIClient

from apps.catalog.models import Service

pytestmark = pytest.mark.django_db

SERVICES = "/api/v1/catalog/services/"


def test_lists_the_seeded_services_without_sign_in():
    res = APIClient().get(SERVICES)
    assert res.status_code == 200
    assert res.data["count"] == 9  # 8 services + "Other Specialized Clinical Care"
    assert res.data["services"][0]["code"] == "srv-1"


def test_inactive_services_are_hidden():
    Service.objects.filter(code="srv-2").update(is_active=False)
    codes = [s["code"] for s in APIClient().get(SERVICES).data["services"]]
    assert "srv-2" not in codes and len(codes) == 8
