"""Which status changes are allowed. One table, used by the admin API and the patient's cancel."""
from apps.common.rules import ensure

from .models import Booking, Visit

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


def check_assignment_transition(booking_status, payment_succeeded):
    ensure(
        booking_status == S.APPROVED,
        "A nurse can only be assigned to an approved booking.",
    )
    ensure(
        payment_succeeded,
        "A nurse can only be assigned after payment is successful.",
    )


VISIT_TRANSITIONS = {
    None: {Visit.Status.IN_PROGRESS},
    Visit.Status.IN_PROGRESS: {Visit.Status.COMPLETED},
    Visit.Status.COMPLETED: set(),
}


def check_visit_transition(current_status, new_status):
    ensure(
        new_status in VISIT_TRANSITIONS.get(current_status, set()),
        "This visit status change is not allowed.",
    )
