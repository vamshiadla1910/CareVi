"""Appointment booking: patients submit and see their own; only admins manage them."""
from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from apps.audit.models import AuditLog
from apps.authentication.tests.helpers import make_user, sign_in
from apps.bookings.models import Booking
from apps.catalog.models import Service
from apps.common.constants import Role
from apps.users.models import AdminProfile

pytestmark = pytest.mark.django_db

BOOKINGS = "/api/v1/bookings/"
MY = "/api/v1/bookings/my-bookings/"


def tomorrow(days=1):
    return (timezone.localdate() + timedelta(days=days)).isoformat()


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
    return Service.objects.get(code="srv-3")  # added by the catalog data migration


@pytest.fixture
def patient():
    return make_user(Role.PATIENT, email="ravi@example.com", phone="9876500001", full_name="Ravi Kumar")


@pytest.fixture
def other_patient():
    return make_user(Role.PATIENT, email="meena@example.com", phone="9876500002", full_name="Meena Rao")


@pytest.fixture
def admin():
    return make_user(Role.ADMIN, email="admin@example.com", phone="9876500010", full_name="Site Admin")


def booking_data(chosen_service, **overrides):
    # The same fields the website's Book Appointment form sends
    data = {"patient_name": "Ramesh Kumar", "service": str(chosen_service.id), "purpose": "Post-stroke care",
            "phone_number": "+91 98765 00001", "appointment_date": tomorrow(),
            "preferred_time": "12-Hour Day Shift (8:00 AM - 8:00 PM)",
            "address": "Flat 12, Green Residency, Madhapur, Hyderabad",
            "care_requirements": "Post-stroke care for my father, needs help with mobility.",
            "additional_notes": ""}
    data.update(overrides)
    return data


def book(client, chosen_service, **overrides):
    return client.post(BOOKINGS, booking_data(chosen_service, **overrides), format="json")


# ---- Submitting ---------------------------------------------------------------------------------

def test_patient_submits_booking(patient, service):
    res = book(client_for(patient), service)
    assert res.status_code == 201, res.data
    b = res.data["booking"]
    assert b["status"] == "PENDING"
    assert b["booking_reference"].startswith("CP-")
    assert b["patient_name"] == "Ramesh Kumar" and b["account_name"] == "Ravi Kumar"
    assert b["patient_email"] == "ravi@example.com" and b["purpose"] == "Post-stroke care"
    assert b["service_name"] == service.name and b["preferred_time"].startswith("12-Hour Day Shift")
    assert b["phone_number"] == "+919876500001"
    assert b["booking_reference"] in res.data["message"]

    saved = Booking.objects.get(pk=b["id"])
    assert saved.user == patient and saved.created_at is not None
    assert AuditLog.objects.filter(action="booking.created", target_id=str(saved.pk)).exists()


def test_cannot_book_for_another_user(patient, other_patient, service):
    """A "user" field in the body is ignored: the booking always belongs to the signed-in patient."""
    res = book(client_for(patient), service, user=str(other_patient.id))
    assert res.status_code == 201
    assert Booking.objects.get().user == patient


def test_phone_defaults_to_account_phone(patient, service):
    res = book(client_for(patient), service, phone_number="")
    assert res.status_code == 201
    assert res.data["booking"]["phone_number"] == patient.phone


@pytest.mark.parametrize("overrides, field", [
    ({"appointment_date": (timezone.localdate() - timedelta(days=1)).isoformat()}, "appointment_date"),
    ({"preferred_time": ""}, "preferred_time"),
    ({"patient_name": "R2"}, "patient_name"),
    ({"purpose": ""}, "purpose"),
    ({"appointment_date": tomorrow(400)}, "appointment_date"),
    ({"phone_number": "12345"}, "phone_number"),
    ({"address": ""}, "address"),
    ({"care_requirements": "help"}, "care_requirements"),
    ({"service": "No Such Service"}, "service"),
])
def test_invalid_submissions_are_rejected(patient, service, overrides, field):
    res = book(client_for(patient), service, **overrides)
    assert res.status_code == 400
    assert field in res.data["errors"]
    assert Booking.objects.count() == 0


def test_missing_required_fields(patient):
    res = client_for(patient).post(BOOKINGS, {}, format="json")
    assert res.status_code == 400
    for field in ("patient_name", "service", "purpose", "preferred_time", "address", "care_requirements"):
        assert field in res.data["errors"]


def test_inactive_service_cannot_be_booked(patient, service):
    service.is_active = False
    service.save()
    res = book(client_for(patient), service)
    assert res.status_code == 400
    assert res.data["errors"]["service"] == ["This service is not available for booking."]


def test_duplicate_open_booking_is_rejected_until_cancelled(patient, service):
    client = client_for(patient)
    first = book(client, service)
    assert first.status_code == 201
    again = book(client, service)
    assert again.status_code == 400
    assert "already have an open request" in again.data["message"]
    # Another family member, same service and date, is fine.
    assert book(client, service, patient_name="Lakshmi Kumar").status_code == 201
    # Another date is fine.
    assert book(client, service, appointment_date=tomorrow(2)).status_code == 201
    # After cancelling, the same date can be booked again.
    assert client.post(f"{BOOKINGS}{first.data['booking']['id']}/cancel/").status_code == 200
    assert book(client, service).status_code == 201


def test_only_patients_can_submit(admin, service):
    assert book(client_for(admin), service).status_code == 403
    nurse = make_user(Role.NURSE, email="nurse@example.com", phone="9876500020")
    assert book(client_for(nurse), service).status_code == 403
    assert book(APIClient(), service).status_code == 401


# ---- Patient: my bookings, details, cancel ------------------------------------------------------

def test_my_bookings_shows_only_my_own(patient, other_patient, service):
    book(client_for(patient), service)
    book(client_for(other_patient), service)
    res = client_for(patient).get(MY)
    assert res.status_code == 200
    assert res.data["count"] == 1
    assert res.data["results"][0]["patient_email"] == "ravi@example.com"


def test_patient_cannot_see_another_patients_booking(patient, other_patient, service):
    theirs = book(client_for(other_patient), service).data["booking"]["id"]
    client = client_for(patient)
    assert client.get(f"{BOOKINGS}{theirs}/").status_code == 404
    assert client.post(f"{BOOKINGS}{theirs}/cancel/").status_code == 404


def test_owner_and_admin_can_view_details(patient, admin, service):
    booking_id = book(client_for(patient), service).data["booking"]["id"]
    assert client_for(patient).get(f"{BOOKINGS}{booking_id}/").status_code == 200
    assert client_for(admin).get(f"{BOOKINGS}{booking_id}/").data["booking"]["id"] == booking_id


def test_patient_cannot_cancel_after_approval(patient, admin, service):
    booking_id = book(client_for(patient), service).data["booking"]["id"]
    client_for(admin).patch(f"{BOOKINGS}{booking_id}/status/", {"status": "APPROVED"}, format="json")
    res = client_for(patient).post(f"{BOOKINGS}{booking_id}/cancel/")
    assert res.status_code == 400
    assert Booking.objects.get(pk=booking_id).status == "APPROVED"


# ---- Admin: list, search, filters, status ------------------------------------------------------

def test_admin_lists_searches_and_filters(patient, other_patient, admin, service):
    mine = book(client_for(patient), service).data["booking"]
    other_service = Service.objects.get(code="srv-1")
    book(client_for(other_patient), other_service, appointment_date=tomorrow(3))
    client = client_for(admin)

    assert client.get(BOOKINGS).data["count"] == 2
    assert client.get(BOOKINGS, {"search": "ravi"}).data["count"] == 1
    assert client.get(BOOKINGS, {"search": "ramesh"}).data["count"] == 2
    assert client.get(BOOKINGS, {"search": "meena@example"}).data["count"] == 1
    assert client.get(BOOKINGS, {"search": mine["booking_reference"].lower()}).data["count"] == 1
    assert client.get(BOOKINGS, {"service": str(other_service.id)}).data["count"] == 1
    assert client.get(BOOKINGS, {"appointment_date": tomorrow(3)}).data["count"] == 1
    assert client.get(BOOKINGS, {"status": "PENDING"}).data["count"] == 2
    assert client.get(BOOKINGS, {"status": "APPROVED"}).data["count"] == 0


def test_patient_cannot_use_admin_list(patient):
    assert client_for(patient).get(BOOKINGS).status_code == 403


def test_admin_approves_then_completes(patient, admin, service):
    booking_id = book(client_for(patient), service).data["booking"]["id"]
    client = client_for(admin)
    res = client.patch(f"{BOOKINGS}{booking_id}/status/",
                       {"status": "APPROVED", "admin_notes": "Nurse Anjali will visit."}, format="json")
    assert res.status_code == 200, res.data
    assert res.data["booking"]["status"] == "APPROVED"
    assert res.data["booking"]["next_statuses"] == ["CANCELLED", "COMPLETED"]
    # The patient sees the admin's note.
    mine = client_for(patient).get(f"{BOOKINGS}{booking_id}/").data["booking"]
    assert mine["admin_notes"] == "Nurse Anjali will visit." and mine["can_cancel"] is False

    assert client.patch(f"{BOOKINGS}{booking_id}/status/", {"status": "COMPLETED"},
                        format="json").data["booking"]["status"] == "COMPLETED"
    assert AuditLog.objects.filter(action="booking.status_updated").count() == 2


def test_admin_rejects_and_rejected_is_final(patient, admin, service):
    booking_id = book(client_for(patient), service).data["booking"]["id"]
    client = client_for(admin)
    res = client.patch(f"{BOOKINGS}{booking_id}/status/",
                       {"status": "REJECTED", "admin_notes": "No nurse available on this date."}, format="json")
    assert res.data["booking"]["status"] == "REJECTED"
    again = client.patch(f"{BOOKINGS}{booking_id}/status/", {"status": "APPROVED"}, format="json")
    assert again.status_code == 400
    assert again.data["message"] == "A rejected booking cannot be changed to approved."


def test_admin_can_add_notes_only(patient, admin, service):
    booking_id = book(client_for(patient), service).data["booking"]["id"]
    res = client_for(admin).patch(f"{BOOKINGS}{booking_id}/status/", {"admin_notes": "Called the patient."},
                                  format="json")
    assert res.status_code == 200
    assert res.data["booking"]["status"] == "PENDING"
    assert res.data["booking"]["admin_notes"] == "Called the patient."


def test_status_update_needs_something(patient, admin, service):
    booking_id = book(client_for(patient), service).data["booking"]["id"]
    client = client_for(admin)
    assert client.patch(f"{BOOKINGS}{booking_id}/status/", {}, format="json").status_code == 400
    assert client.patch(f"{BOOKINGS}{booking_id}/status/", {"status": "DONE"}, format="json").status_code == 400


def test_patient_cannot_change_status(patient, service):
    client = client_for(patient)
    booking_id = book(client, service).data["booking"]["id"]
    res = client.patch(f"{BOOKINGS}{booking_id}/status/", {"status": "APPROVED"}, format="json")
    assert res.status_code == 403
    assert Booking.objects.get(pk=booking_id).status == "PENDING"


def test_unknown_booking_is_404(admin):
    assert client_for(admin).get(f"{BOOKINGS}00000000-0000-0000-0000-000000000000/").status_code == 404


# ---- Map location -----------------------------------------------------------------------------

def test_map_pin_is_saved_and_linked(patient, service):
    res = book(client_for(patient), service, latitude=17.44812345678, longitude=78.3915098765)
    assert res.status_code == 201, res.data
    assert res.data["booking"]["map_url"] == "https://www.google.com/maps?q=17.448123,78.391510"


def test_no_pin_means_no_map_link(patient, service):
    res = book(client_for(patient), service, latitude=None, longitude=None)
    assert res.status_code == 201
    assert res.data["booking"]["map_url"] == ""


def test_half_a_pin_is_rejected(patient, service):
    res = book(client_for(patient), service, latitude=17.4)
    assert res.status_code == 400 and "latitude" in res.data["errors"]



# ---- The website form's own shapes -----------------------------------------------------------

def test_service_can_be_sent_by_name(patient):
    res = book(client_for(patient), Service.objects.get(code="srv-1"), service="Post-Surgical & Wound Management")
    assert res.status_code == 201
    assert res.data["booking"]["service_name"] == "Post-Surgical & Wound Management"


def test_other_service_option_exists(patient, service):
    res = book(client_for(patient), service, service="Other Specialized Clinical Care")
    assert res.status_code == 201


def test_preferred_date_and_city_are_optional(patient, service):
    res = book(client_for(patient), service, appointment_date=None)
    assert res.status_code == 201, res.data
    assert res.data["booking"]["appointment_date"] is None and res.data["booking"]["city"] == ""
    # A second open request for the same patient and service (also without a date) is a duplicate.
    assert book(client_for(patient), service, appointment_date=None).status_code == 400
