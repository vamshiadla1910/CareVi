"""Ratings: signed-in patients write reviews; the admin approves them; the website shows approved ones."""
import pytest
from rest_framework.test import APIClient

from apps.audit.models import AuditLog
from apps.authentication.tests.helpers import make_user, sign_in
from apps.catalog.models import Service
from apps.common.constants import Role
from apps.reviews.models import Review
from apps.users.models import AdminProfile

pytestmark = pytest.mark.django_db

REVIEWS = "/api/v1/reviews/"
PUBLIC = "/api/v1/reviews/public/"
STATS = "/api/v1/reviews/stats/"
COMMENT = "The nurse was punctual, gentle and explained every step clearly."


def client_for(user):
    client = APIClient()
    path = {
        True: "/api/v1/auth/admin/login/",
        False: "/api/v1/auth/login/",
    }[isinstance(user, AdminProfile)]
    assert sign_in(client, user.email, path=path).status_code == 200
    client.defaults.update({True: {"HTTP_X_CAREVI_ACCOUNT": "admin"}, False: {}}[isinstance(user, AdminProfile)])
    return client


@pytest.fixture
def service():
    return Service.objects.get(code="srv-3")


@pytest.fixture
def patient():
    return make_user(Role.PATIENT, email="ravi@example.com", phone="9876500001", full_name="Ravi Kumar")


@pytest.fixture
def admin():
    return make_user(Role.ADMIN, email="admin@example.com", phone="9876500010", full_name="Site Admin")


def review(client, chosen_service, **overrides):
    body = {"service": chosen_service.name, "rating": 5, "comment": COMMENT, **overrides}
    return client.post(REVIEWS, body, format="json")


# ---- submitting ------------------------------------------------------------------------------------

def test_patient_submits_review_saved_as_pending(patient, service):
    res = review(client_for(patient), service)
    assert res.status_code == 201, res.data
    saved = Review.objects.get()
    assert saved.user == patient and saved.service == service and saved.rating == 5
    assert saved.status == Review.Status.PENDING and saved.reference.startswith("REV-")
    assert res.data["review"]["patient_name"] == "Ravi Kumar"
    assert AuditLog.objects.filter(action="review.created").exists()


def test_service_can_be_sent_by_id(patient, service):
    assert review(client_for(patient), service, service=str(service.id)).status_code == 201


def test_name_and_user_cannot_be_faked(patient, service):
    other = make_user(Role.PATIENT, email="other@example.com", phone="9876500002", full_name="Other Person")
    review(client_for(patient), service, user=str(other.id), userName="Dr Famous")
    assert Review.objects.get().user == patient


def test_signed_out_cannot_review(service):
    assert review(APIClient(), service).status_code == 401
    assert not Review.objects.exists()


def test_admin_and_nurse_cannot_review(admin, service):
    assert review(client_for(admin), service).status_code == 403
    nurse = make_user(Role.NURSE, email="nurse@example.com", phone="9876500020")
    assert review(client_for(nurse), service).status_code == 403


@pytest.mark.parametrize("overrides, field", [
    ({"rating": 0}, "rating"),
    ({"rating": 6}, "rating"),
    ({"rating": "abc"}, "rating"),
    ({"comment": "too short"}, "comment"),
    ({"comment": "x" * 601}, "comment"),
    ({"comment": "<b></b>😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀"}, "comment"),  # nothing left after cleaning
    ({"service": "Not A Real Service"}, "service"),
])
def test_invalid_reviews_are_rejected(patient, service, overrides, field):
    res = review(client_for(patient), service, **overrides)
    assert res.status_code == 400 and field in res.data["errors"]
    assert not Review.objects.exists()


def test_inactive_service_cannot_be_reviewed(patient, service):
    service.is_active = False
    service.save()
    assert review(client_for(patient), service).status_code == 400


def test_html_and_emoji_are_removed(patient, service):
    review(client_for(patient), service, comment=f"<script>alert(1)</script>{COMMENT} 😀")
    assert Review.objects.get().comment == f"alert(1){COMMENT}"


def test_several_reviews_allowed(patient, service):
    client = client_for(patient)
    assert review(client, service).status_code == 201
    assert review(client, service, rating=4).status_code == 201
    assert Review.objects.count() == 2


# ---- admin -----------------------------------------------------------------------------------------

def test_admin_lists_filters_and_approves(patient, admin, service):
    client = client_for(patient)
    review(client, service, rating=5)
    review(client, Service.objects.get(code="srv-1"), rating=2)
    admin_client = client_for(admin)

    assert admin_client.get(REVIEWS).data["count"] == 2
    assert admin_client.get(REVIEWS, {"rating": 2}).data["count"] == 1
    assert admin_client.get(REVIEWS, {"search": "ravi"}).data["count"] == 2
    assert admin_client.get(REVIEWS, {"service": str(service.id)}).data["count"] == 1
    assert admin_client.get(REVIEWS, {"status": "PENDING"}).data["count"] == 2

    stats = admin_client.get(STATS).data
    assert stats["total_reviews"] == 2 and stats["average_rating"] == 3.5
    assert stats["five_stars"] == 1 and stats["low_ratings"] == 1 and stats["pending"] == 2

    target = Review.objects.get(rating=5)
    res = admin_client.patch(f"{REVIEWS}{target.id}/", {"status": "APPROVED"}, format="json")
    assert res.status_code == 200 and res.data["review"]["status"] == "APPROVED"
    target.refresh_from_db()
    assert target.reviewed_by is None and target.reviewed_by_admin == admin and target.reviewed_at is not None
    assert AuditLog.objects.filter(action="review.status_changed").exists()


def test_patient_cannot_use_admin_endpoints(patient, service):
    client = client_for(patient)
    review(client, service)
    target = Review.objects.get()
    assert client.get(REVIEWS).status_code in (401, 403)
    assert client.get(STATS).status_code in (401, 403)
    assert client.patch(f"{REVIEWS}{target.id}/", {"status": "APPROVED"}, format="json").status_code in (401, 403)
    target.refresh_from_db()
    assert target.status == Review.Status.PENDING


def test_bad_status_is_rejected(patient, admin, service):
    review(client_for(patient), service)
    target = Review.objects.get()
    res = client_for(admin).patch(f"{REVIEWS}{target.id}/", {"status": "DELETED"}, format="json")
    assert res.status_code == 400


# ---- public website --------------------------------------------------------------------------------

def test_public_page_shows_only_approved_without_personal_data(patient, admin, service):
    client = client_for(patient)
    review(client, service, rating=5)
    review(client, service, rating=1, comment="Not happy with the late arrival of the nurse.")
    good, bad = Review.objects.get(rating=5), Review.objects.get(rating=1)
    admin_client = client_for(admin)
    admin_client.patch(f"{REVIEWS}{good.id}/", {"status": "APPROVED"}, format="json")
    admin_client.patch(f"{REVIEWS}{bad.id}/", {"status": "HIDDEN"}, format="json")

    res = APIClient().get(PUBLIC)  # no sign-in needed
    assert res.status_code == 200
    items = res.data["reviews"]
    assert [i["reference"] for i in items] == [good.reference]
    assert items[0]["display_name"] == "Ravi K."
    assert "patient_email" not in items[0] and "ravi@example.com" not in str(res.data)


def test_rate_limit_on_submitting(patient, service, settings):
    from rest_framework.settings import api_settings

    rates = {**api_settings.DEFAULT_THROTTLE_RATES, "review": "2/hour"}
    settings.REST_FRAMEWORK = {**settings.REST_FRAMEWORK, "DEFAULT_THROTTLE_RATES": rates}
    from apps.reviews.throttles import ReviewThrottle

    ReviewThrottle.THROTTLE_RATES = rates
    try:
        client = client_for(patient)
        assert review(client, service).status_code == 201
        assert review(client, service).status_code == 201
        assert review(client, service).status_code == 429
    finally:
        ReviewThrottle.THROTTLE_RATES = api_settings.DEFAULT_THROTTLE_RATES
