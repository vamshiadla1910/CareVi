import pytest

from apps.audit.models import AuditLog
from apps.bookings.models import Booking, NurseAssignment
from apps.catalog.models import Service
from apps.payments.models import PaymentRequest
from apps.replacements.models import NurseReplacementRequest
from apps.users.models import Role, User


@pytest.fixture
def replacement_data(db):
    admin = User.objects.create_user(
        phone="+919899999991", email="replace-admin@example.com", password="Care-Pulse-2026",
        full_name="Replacement Admin", role=Role.ADMIN,
    )
    patient = User.objects.create_user(
        phone="+919833333331", email="replace-patient@example.com", password="Care-Pulse-2026",
        full_name="Replacement Patient", role=Role.PATIENT,
    )
    other_patient = User.objects.create_user(
        phone="+919833333332", email="replace-other@example.com", password="Care-Pulse-2026",
        full_name="Other Patient", role=Role.PATIENT,
    )
    nurses = [
        User.objects.create_user(
            phone=f"+9198{number:08d}", email=f"replace-nurse-{number}@example.com",
            password="Care-Pulse-2026", full_name=f"Replacement Nurse {number}", role=Role.NURSE,
        )
        for number in (1, 2)
    ]
    service = Service.objects.create(
        code="replacement-test-service", name="Replacement Care", category="general",
        short_description="Home visits", is_active=True,
    )
    booking = Booking.objects.create(
        user=patient, service=service, patient_name="Replacement Patient", phone_number=patient.phone,
        purpose="Home care", address="10 Test Street", appointment_date="2026-12-29",
        preferred_time="Morning", care_requirements="Daily nursing support",
        status=Booking.Status.APPROVED, nurse=nurses[0],
    )
    PaymentRequest.objects.create(
        booking=booking, requested_by=patient, amount="1000.00", status=PaymentRequest.Status.PAID,
    )
    assignment = NurseAssignment.objects.create(booking=booking, nurse=nurses[0], assigned_by=admin)
    unassigned = Booking.objects.create(
        user=patient, service=service, patient_name="Replacement Patient", phone_number=patient.phone,
        purpose="Home care", address="10 Test Street", appointment_date="2026-12-30",
        preferred_time="Morning", care_requirements="Daily nursing support",
        status=Booking.Status.APPROVED,
    )
    return {
        "admin": admin, "patient": patient, "other_patient": other_patient, "nurses": nurses,
        "booking": booking, "assignment": assignment, "unassigned": unassigned,
    }


@pytest.mark.django_db
def test_patient_can_request_only_for_owned_active_assignment_and_admin_reassigns(api, replacement_data):
    data = replacement_data
    patient, booking = data["patient"], data["booking"]
    api.force_authenticate(user=patient)

    missing_assignment = api.post(
        "/api/v1/replacements/",
        {"booking_id": str(data["unassigned"].pk), "reason": "A different nurse is needed."},
        format="json",
    )
    assert missing_assignment.status_code == 400

    api.force_authenticate(user=data["other_patient"])
    assert api.post(
        "/api/v1/replacements/",
        {"booking_id": str(booking.pk), "reason": "A different nurse is needed."},
        format="json",
    ).status_code == 403

    api.force_authenticate(user=patient)
    created = api.post(
        "/api/v1/replacements/",
        {"booking_id": str(booking.pk), "reason": "Please assign a nurse who speaks Kannada."},
        format="json",
    )
    assert created.status_code == 201, created.data
    replacement_id = created.data["replacement"]["id"]
    request_record = NurseReplacementRequest.objects.get(pk=replacement_id)
    assert request_record.assignment_id == data["assignment"].pk
    assert api.post(
        "/api/v1/replacements/",
        {"booking_id": str(booking.pk), "reason": "Please assign a nurse who speaks Kannada."},
        format="json",
    ).status_code == 400
    assert len(api.get("/api/v1/replacements/my-requests/").data["results"]) == 1

    api.force_authenticate(user=data["admin"])
    approved = api.patch(
        f"/api/v1/admin/replacements/{replacement_id}/approve/",
        {"new_nurse_id": str(data["nurses"][1].pk), "admin_note": "Family contacted."},
        format="json",
    )
    assert approved.status_code == 200, approved.data
    assert approved.data["replacement"]["status"] == "completed"
    data["assignment"].refresh_from_db()
    booking.refresh_from_db()
    assignments = NurseAssignment.objects.filter(booking=booking).order_by("assigned_at")
    assert not data["assignment"].is_active
    assert assignments.count() == 2
    assert assignments.filter(is_active=True, nurse=data["nurses"][1]).exists()
    assert booking.nurse_id == data["nurses"][1].pk
    assert AuditLog.objects.filter(action="replacement.approved").exists()


@pytest.mark.django_db
def test_admin_can_reject_with_notes_and_keep_active_assignment(api, replacement_data):
    data = replacement_data
    api.force_authenticate(user=data["patient"])
    created = api.post(
        "/api/v1/replacements/",
        {"booking_id": str(data["booking"].pk), "reason": "Please assign another nurse."},
        format="json",
    )
    assert created.status_code == 201

    api.force_authenticate(user=data["admin"])
    rejected = api.patch(
        f"/api/v1/admin/replacements/{created.data['replacement']['id']}/reject/",
        {"admin_note": "No suitable nurse available right now."},
        format="json",
    )
    assert rejected.status_code == 200
    assert rejected.data["replacement"]["status"] == "rejected"
    data["assignment"].refresh_from_db()
    data["booking"].refresh_from_db()
    assert data["assignment"].is_active
    assert data["booking"].nurse_id == data["nurses"][0].pk
