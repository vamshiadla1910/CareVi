"""The nurse job application workflow, one file per step.

submission  the public form                                       -> Submitted
review      admin moves it along: Under Review, Shortlisted, Rejected; hands Approved to approval
approval    creates the nurse account and emails the set-password link -> Approved -> Email Sent
emails      sends each email and logs whether it was sent or failed
history     changes the status and writes the status history
"""
from .approval import resend_account_email
from .review import StatusChange, change_status
from .submission import submit_application

__all__ = ["StatusChange", "change_status", "resend_account_email", "submit_application"]
