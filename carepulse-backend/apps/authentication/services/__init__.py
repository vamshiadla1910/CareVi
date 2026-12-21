"""Everything other modules and the views may use from authentication, in one place.

registration   new patient accounts
login          email / mobile + password, lockout after repeated failures, admin-only sign-in
passwords      forgot, reset and change password
password_links one-time links and the emails that carry them
sessions       JWT access + refresh tokens, HttpOnly cookies, rotation, sign-out
"""
from .login import login_admin, login_with_password
from .password_links import NEW_ACCOUNT_SUBJECT, password_email_body, reset_link_token_generator, send_password_email
from .passwords import change_password, request_password_reset, reset_password, reset_password_by_email
from .registration import register_patient
from .sessions import (
    clear_auth_cookies,
    end_all_sessions,
    is_remembered,
    issue_session,
    logout,
    rotate_session,
    set_auth_cookies,
)

__all__ = [
    "NEW_ACCOUNT_SUBJECT",
    "change_password",
    "clear_auth_cookies",
    "end_all_sessions",
    "is_remembered",
    "issue_session",
    "login_admin",
    "login_with_password",
    "logout",
    "password_email_body",
    "register_patient",
    "request_password_reset",
    "reset_link_token_generator",
    "reset_password",
    "reset_password_by_email",
    "rotate_session",
    "send_password_email",
    "set_auth_cookies",
]
