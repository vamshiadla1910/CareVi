"""The nurse job application workflow, one file per step.

submission  the public form                                              -> Submitted
review      admin shortlists or rejects (each emails the applicant); hands Approved to approval
approval    creates the nurse account and emails the set-password link   -> Approved -> Email Sent
emails      writes, previews and sends each email, and logs whether it was sent or failed
status      locks the application and saves its new status
"""
from .emails import preview_email
from .review import StatusChange, change_status, create_nurse_credentials, resend_email
from .submission import submit_application

__all__ = [
    "StatusChange",
    "change_status",
    "create_nurse_credentials",
    "preview_email",
    "resend_email",
    "submit_application",
]
