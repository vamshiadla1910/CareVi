"""Which status an application may move to from each status.

Submitted -> Under Review -> Shortlisted -> Approved -> Email Sent
Rejected is possible from Submitted, Under Review and Shortlisted, and is final.
Approved -> Email Sent is done by the system once the set-password email is delivered.
"""
from apps.common.rules import ensure

from .models import ApplicationStatus as S

# Moves an admin may ask for.
ADMIN_TRANSITIONS = {
    S.SUBMITTED: {S.UNDER_REVIEW, S.REJECTED},
    S.UNDER_REVIEW: {S.SHORTLISTED, S.REJECTED},
    S.SHORTLISTED: {S.APPROVED, S.REJECTED},
    S.APPROVED: set(),
    S.REJECTED: set(),
    S.EMAIL_SENT: set(),
}

# Moves only the system makes.
SYSTEM_TRANSITIONS = {
    S.APPROVED: {S.EMAIL_SENT},
}


def check_transition(current, new, *, system=False):
    """system=True: a move the workflow makes itself. system=False: a move an admin asked for."""
    allowed = {True: SYSTEM_TRANSITIONS, False: ADMIN_TRANSITIONS}[system].get(current, set())
    ensure(new in allowed, f"An application that is '{S(current).label}' cannot be moved to '{S(new).label}'.")
