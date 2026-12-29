"""Admin API tests for persistent nurse assignment and eligibility."""
from datetime import timedelta

import pytest
from django.utils import timezone

from apps.audit.models import AuditLog
from apps.bookings.models import Booking, NurseAssignment
from apps.catalog.models import Service
from apps.payments.models import PaymentRequest
from apps.users.models import Role, User


@pytest.fixture
def assignment_context(db):
    admin = User.objects.create_user(
        phone="+919899999991",
        email="assignment-admin@example.com",
        password="Care-Pulse-2026",
        full_name="Assignment Admin",
        role=Role.ADMIN,
    )
    patient = User.objects.create_user(
        phone="+919833333331",
        email="assignment-patient@example.com",
        password="Care-Pulse-2026",
        full_name="Assignment Patient",
        role=Role.PATIENT,
    )
    nurses = [
        User.objects.create_user(
            phone=phone,
            email=f"assignment-nurse-{number}@example.com",
            password="Care-Pulse-2026",
            full_name=f"Assignment Nurse {number}",
            role=Role.NURSE,
        )
        for number, phone in ((1, "+919811111111"), (2, "+919822222222"))
    ]
    service = Service.objects.create(
        code="assignment-test-service",
        name="Assignment Test Care",
        category="home-care",
        is_active=True,
    )
    booking = Booking.objects.create(
        user=patient,
        service=service,
        patient_name="Patient Name",
        phone_number=patient.phone,
        purpose="Post-operative care",
        appointment_date=timezone.localdate() + timedelta(days=2),
        preferred_time="Morning",
        address="12 Test Road",
        city="Hyderabad",
        care_requirements="Daily nursing support",
        status=Booking.Status.APPROVED,
    )
    payment = PaymentRequest.objects.create(
        booking=booking,
        requested_by=patient,
        amount="1000.00",
        status=PaymentRequest.Status.PAID,
    )
    return admin, patient, nurses, booking, payment


@pytest.mark.django_db
def test_admin_can_list_assign_and_change_nurse(api, assignment_context):
    admin, _, nurses, booking, _ = assignment_context
    api.force_authenticate(user=admin)

    available = api.get("/api/v1/admin/nurses/available/")
    assert available.status_code == 200
    assert {row["id"] for row in available.data["nurses"]} >= {str(nurse.id) for nurse in nurses}

    initial = api.post(
        f"/api/v1/admin/bookings/{booking.id}/assign-nurse/",
        {"nurse_id": str(nurses[0].id)},
        format="json",
    )
    assert initial.status_code == 200
    assert initial.data["booking"]["nurse_id"] == str(nurses[0].id)
    assert NurseAssignment.objects.filter(booking=booking, is_active=True).count() == 1
    assert AuditLog.objects.filter(action="booking.nurse_assigned").exists()

    changed = api.patch(
        f"/api/v1/admin/bookings/{booking.id}/assign-nurse/",
        {"nurse_id": str(nurses[1].id)},
        format="json",
    )
    assert changed.status_code == 200
    assert changed.data["booking"]["nurse_id"] == str(nurses[1].id)
    assignments = NurseAssignment.objects.filter(booking=booking).order_by("assigned_at")
    assert assignments.count() == 2
    assert list(assignments.values_list("is_active", flat=True)) == [False, True]


@pytest.mark.django_db
@pytest.mark.parametrize(
    "booking_status,payment_status",
    [
        (Booking.Status.PENDING, PaymentRequest.Status.PAID),
        (Booking.Status.APPROVED, PaymentRequest.Status.PENDING),
        (Booking.Status.APPROVED, PaymentRequest.Status.FAILED),
    ],
)
def test_assignment_requires_approved_booking_and_successful_payment(
    api, assignment_context, booking_status, payment_status
):
    admin, _, nurses, booking, payment = assignment_context
    api.force_authenticate(user=admin)
    booking.status = booking_status
    booking.save(update_fields=["status"])
    payment.status = payment_status
    payment.save(update_fields=["status"])

    response = api.post(
        f"/api/v1/admin/bookings/{booking.id}/assign-nurse/",
        {"nurse_id": str(nurses[0].id)},
        format="json",
    )

    assert response.status_code == 400
    assert booking.nurse_id is None
    assert not NurseAssignment.objects.filter(booking=booking, is_active=True).exists()
