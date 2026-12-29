import pytest

from apps.bookings.models import NurseAssignment
from .test_nurse_assignment_api import assignment_context


@pytest.mark.django_db
def test_nurse_decision_updates_patient_and_admin_booking_status(api, assignment_context):
    admin, patient, nurses, booking, _ = assignment_context

    api.force_authenticate(user=admin)
    assigned = api.post(
        f"/api/v1/admin/bookings/{booking.id}/assign-nurse/",
        {"nurse_id": str(nurses[0].id)},
        format="json",
    )
    assert assigned.status_code == 200
    assert assigned.data["booking"]["nurse_assignment_status"] == NurseAssignment.Status.PENDING

    api.force_authenticate(user=nurses[0])
    requests = api.get("/api/v1/nurse/assignments/")
    assert requests.status_code == 200
    assert requests.data["count"] == 1
    assert requests.data["requests"][0]["booking"]["address"] == booking.address
    assert requests.data["requests"][0]["booking"]["care_requirements"] == booking.care_requirements
    assert api.get("/api/v1/nurse/assigned-patients/").data["count"] == 0

    api.force_authenticate(user=patient)
    row = api.get("/api/v1/bookings/my-bookings/").data["results"][0]
    assert row["nurse_assignment_status"] == NurseAssignment.Status.PENDING
    assert row["nurse_id"] is None
    assert row["nurse_name"] == ""

    assignment = NurseAssignment.objects.get(booking=booking, is_active=True)
    api.force_authenticate(user=nurses[0])
    accepted = api.post(
        f"/api/v1/nurse/assignments/{assignment.id}/decision/",
        {"decision": NurseAssignment.Status.ACCEPTED},
        format="json",
    )
    assert accepted.status_code == 200
    assert not api.get("/api/v1/nurse/assignments/").data["count"]

    api.force_authenticate(user=patient)
    row = api.get("/api/v1/bookings/my-bookings/").data["results"][0]
    assert row["nurse_assignment_status"] == NurseAssignment.Status.ACCEPTED
    assert row["nurse_id"] == str(nurses[0].id)

    api.force_authenticate(user=admin)
    reassigned = api.patch(
        f"/api/v1/admin/bookings/{booking.id}/assign-nurse/",
        {"nurse_id": str(nurses[1].id)},
        format="json",
    )
    assert reassigned.status_code == 200

    rejected_assignment = NurseAssignment.objects.get(
        booking=booking, nurse=nurses[1], is_active=True
    )
    api.force_authenticate(user=nurses[1])
    rejected = api.post(
        f"/api/v1/nurse/assignments/{rejected_assignment.id}/decision/",
        {"decision": NurseAssignment.Status.REJECTED},
        format="json",
    )
    assert rejected.status_code == 200

    api.force_authenticate(user=patient)
    row = api.get("/api/v1/bookings/my-bookings/").data["results"][0]
    assert row["nurse_assignment_status"] == NurseAssignment.Status.REJECTED
    assert row["nurse_id"] is None

    api.force_authenticate(user=admin)
    admin_booking = api.get(f"/api/v1/bookings/{booking.id}/")
    assert admin_booking.status_code == 200
    assert admin_booking.data["booking"]["nurse_assignment_status"] == NurseAssignment.Status.REJECTED

    replacement = api.patch(
        f"/api/v1/admin/bookings/{booking.id}/assign-nurse/",
        {"nurse_id": str(nurses[0].id)},
        format="json",
    )
    assert replacement.status_code == 200
    assert replacement.data["booking"]["nurse_assignment_status"] == NurseAssignment.Status.PENDING
