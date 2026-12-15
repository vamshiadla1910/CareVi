"""The allowed status changes."""
from apps.bookings.models import Booking
from apps.bookings.transitions import admin_can_move, allowed_next

S = Booking.Status


def test_pending_can_be_approved_rejected_or_cancelled():
    assert allowed_next(S.PENDING) == ["APPROVED", "CANCELLED", "REJECTED"]


def test_approved_can_be_completed_or_cancelled():
    assert admin_can_move(S.APPROVED, S.COMPLETED)
    assert admin_can_move(S.APPROVED, S.CANCELLED)
    assert not admin_can_move(S.APPROVED, S.PENDING)


def test_final_statuses_cannot_change():
    for final in (S.REJECTED, S.CANCELLED, S.COMPLETED):
        assert allowed_next(final) == []


def test_pending_cannot_jump_to_completed():
    assert not admin_can_move(S.PENDING, S.COMPLETED)
