import io

import pytest
from django.conf import settings
from django.core.files.uploadedfile import SimpleUploadedFile
from PIL import Image

from apps.bookings.models import Booking, NurseAssignment, Visit
from apps.catalog.models import Service
from apps.payments.models import PaymentRequest
from apps.users.models import Role, User


def _png(name="selfie.png", extra=b""):
    image = io.BytesIO()
    Image.new("RGB", (4, 4), color=(30, 80, 120)).save(image, format="PNG")
    return SimpleUploadedFile(name, image.getvalue() + extra, content_type="image/png")


@pytest.fixture
def nurse_portal_data(db, settings, tmp_path):
    settings.PRIVATE_MEDIA_ROOT = tmp_path / "private"
    settings.MEDIA_ROOT = tmp_path / "public"
    admin = User.objects.create_user(
        phone="+919899999991", email="portal-admin@example.com", password="Care-Pulse-2026",
        full_name="Portal Admin", role=Role.ADMIN,
    )
    patient = User.objects.create_user(
        phone="+919833333331", email="portal-patient@example.com", password="Care-Pulse-2026",
        full_name="Portal Patient", role=Role.PATIENT,
    )
    nurses = [
        User.objects.create_user(
            phone=f"+9198{number:08d}", email=f"portal-nurse-{number}@example.com",
            password="Care-Pulse-2026", full_name=f"Portal Nurse {number}", role=Role.NURSE,
        )
        for number in (1, 2)
    ]
    service = Service.objects.create(
        code="nurse-portal-test", name="Portal Home Care", category="general",
        short_description="Home visits", is_active=True,
    )
    booking = Booking.objects.create(
        user=patient, service=service, patient_name="Patient Name", phone_number=patient.phone,
        purpose="Clinical care", address="10 Test Street", appointment_date="2026-12-29",
        preferred_time="Morning", care_requirements="Daily nursing support",
        status=Booking.Status.APPROVED, nurse=nurses[0],
    )
    PaymentRequest.objects.create(
        booking=booking, requested_by=patient, amount="1000.00", status=PaymentRequest.Status.PAID,
    )
    assignment = NurseAssignment.objects.create(booking=booking, nurse=nurses[0], assigned_by=admin)
    return {"admin": admin, "patient": patient, "nurses": nurses, "booking": booking, "assignment": assignment}


@pytest.mark.django_db
def test_nurse_portal_is_scoped_and_returns_overview_and_history(api, nurse_portal_data):
    data = nurse_portal_data
    nurse, other = data["nurses"]
    api.force_authenticate(user=nurse)

    overview = api.get("/api/v1/nurse/overview/")
    assert overview.status_code == 200
    assert overview.data["overview"]["totalAssigned"] == 1
    assert overview.data["overview"]["pendingVisits"] == 1
    assert api.get("/api/v1/nurse/assigned-patients/").data["count"] == 1
    assert api.get(f"/api/v1/nurse/assigned-patients/{data['booking'].id}/").status_code == 200

    api.force_authenticate(user=other)
    assert api.get("/api/v1/nurse/assigned-patients/").data["count"] == 0
    assert api.get(f"/api/v1/nurse/assigned-patients/{data['booking'].id}/").status_code == 404
    assert api.get("/api/v1/nurse/visits/").data["results"] == []

    api.force_authenticate(user=data["patient"])
    assert api.get("/api/v1/nurse/assigned-patients/").status_code == 403


@pytest.mark.django_db
def test_nurse_can_start_and_end_visit_and_photo_remains_private(api, nurse_portal_data):
    data = nurse_portal_data
    nurse, other = data["nurses"]
    booking = data["booking"]
    api.force_authenticate(user=nurse)

    started = api.post(
        f"/api/v1/nurse/visits/{booking.id}/start/",
        {"start_selfie": _png(), "notes": "Initial assessment"},
        format="multipart",
    )
    assert started.status_code == 201, started.data
    visit = Visit.objects.get(booking=booking)
    assert visit.status == Visit.Status.IN_PROGRESS
    assert visit.start_selfie.storage.location == str(settings.PRIVATE_MEDIA_ROOT.resolve())
    photo_url = started.data["visit"]["start_selfie"]
    assert api.get(photo_url).status_code == 200

    oversized = _png("large.png", b"x" * (5 * 1024 * 1024))
    bad_end = api.post(
        f"/api/v1/nurse/visits/{booking.id}/end/",
        {"end_selfie": oversized, "notes": "Too large"},
        format="multipart",
    )
    assert bad_end.status_code == 400
    assert Visit.objects.get(pk=visit.pk).status == Visit.Status.IN_PROGRESS

    ended = api.post(
        f"/api/v1/nurse/visits/{booking.id}/end/",
        {"end_selfie": _png("end.png"), "notes": "Vitals stable; family briefed."},
        format="multipart",
    )
    assert ended.status_code == 200, ended.data
    visit.refresh_from_db()
    assert visit.status == Visit.Status.COMPLETED
    assert visit.notes == "Vitals stable; family briefed."
    assert visit.end_selfie

    api.force_authenticate(user=other)
    assert api.get(photo_url).status_code == 404
    api.force_authenticate(user=nurse)
    assert api.get("/api/v1/nurse/visits/").data["results"][0]["id"] == str(visit.pk)


@pytest.mark.django_db
def test_nurse_profile_reads_and_persists_own_profile(api, nurse_portal_data):
    nurse = nurse_portal_data["nurses"][0]
    api.force_authenticate(user=nurse)

    response = api.patch(
        "/api/v1/nurse/profile/",
        {"city": "Bengaluru", "preferredShift": "Night Shift"},
        format="json",
    )

    assert response.status_code == 200, response.data
    assert response.data["profile"]["city"] == "Bengaluru"
    assert response.data["profile"]["preferredShift"] == "Night Shift"
    assert api.get("/api/v1/nurse/profile/").data["profile"]["id"] == str(nurse.pk)
