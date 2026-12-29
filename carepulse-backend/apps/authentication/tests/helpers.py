"""Small helpers shared by the authentication, users and nurses tests."""
import re
from urllib.parse import parse_qs, urlparse

from apps.common.constants import Role
from apps.users.models import AdminProfile, User

PASSWORD = "Care-Pulse-2026"


def make_user(role=Role.PATIENT, email="patient@example.com", phone="9876500001", password=PASSWORD,
              full_name="Test Person"):
    creators = {
        Role.ADMIN: lambda: AdminProfile.objects.create_superuser(
            email=email, phone=phone, password=password, full_name=full_name,
        ),
        Role.PATIENT: lambda: User.objects.create_user(
            email=email, phone=phone, password=password, full_name=full_name, role=role,
        ),
        Role.NURSE: lambda: User.objects.create_user(
            email=email, phone=phone, password=password, full_name=full_name, role=role,
        ),
    }
    return creators[role]()


def sign_in(client, identifier, password=PASSWORD, path="/api/v1/auth/login/", **extra):
    return client.post(path, {"identifier": identifier, "password": password}, format="json", **extra)


def link_params(email_body):
    """uid and token from the emailed set-password link."""
    url = re.search(r"https?://\S+/reset-password\?\S+", email_body).group(0)
    query = parse_qs(urlparse(url).query)
    return query["uid"][0], query["token"][0]
