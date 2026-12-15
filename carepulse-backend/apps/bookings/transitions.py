"""Which status changes are allowed. One table, used by the admin API and the patient's cancel."""
from .models import Booking

S = Booking.Status

# current status -> statuses the ADMIN may move it to
ADMIN_TRANSITIONS = {
    S.PENDING: {S.APPROVED, S.REJECTED, S.CANCELLED},
    S.APPROVED: {S.COMPLETED, S.CANCELLED},
    S.REJECTED: set(),   # final
    S.CANCELLED: set(),  # final
    S.COMPLETED: set(),  # final
}

# A patient may cancel only a booking that is still waiting for the admin.
PATIENT_CANCELLABLE = {S.PENDING}


def admin_can_move(current, new):
    return new in ADMIN_TRANSITIONS.get(current, set())


def allowed_next(current):
    return sorted(ADMIN_TRANSITIONS.get(current, set()))
