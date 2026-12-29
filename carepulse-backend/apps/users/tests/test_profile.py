"""Profile edit: everything shown on the profile pages is saved in the database."""
import base64

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient

from apps.audit.models import AuditLog
from apps.authentication.tests.helpers import PASSWORD, make_user, sign_in
from apps.common.constants import Role
from apps.patients.models import PatientProfile
from apps.users.models import AdminProfile, User

pytestmark = pytest.mark.django_db

ME = "/api/v1/auth/me/"
ADMIN_ME = "/api/v1/auth/admin/me/"
JPEG = b"\xff\xd8\xff\xe0" + b"\x00" * 200          # starts like a real JPEG file
PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 200
JPEG_DATA_URL = "data:image/jpeg;base64," + base64.b64encode(JPEG).decode()


def client_for(user):
    client = APIClient()
    path = {
        True: "/api/v1/auth/admin/login/",
        False: "/api/v1/auth/login/",
    }[isinstance(user, AdminProfile)]
    assert sign_in(client, user.email, path=path).status_code == 200
    return client


@pytest.fixture
def patient():
    return make_user(Role.PATIENT, email="ananya@example.com", phone="9876543210", full_name="Ananya Rao")


@pytest.fixture
def admin():
    return make_user(Role.ADMIN, email="admin@example.com", phone="9876500010", full_name="Site Admin")


# ---- saved on the server and still there later --------------------------------------------------

def test_patient_profile_is_saved_and_loaded_again(patient):
    client = client_for(patient)
    res = client.patch(ME, {"fullName": "Ananya R Deshpande", "address": "Flat 4, Lake View, Hyderabad"},
                       format="json")
    assert res.status_code == 200, res.data
    assert res.data["user"]["address"] == "Flat 4, Lake View, Hyderabad"
    assert PatientProfile.objects.get(user=patient).address == "Flat 4, Lake View, Hyderabad"

    # "After refresh / another device": a brand-new session reads the same values from the database.
    again = client_for(patient).get(ME).data["user"]
    assert again["fullName"] == "Ananya R Deshpande" and again["address"] == "Flat 4, Lake View, Hyderabad"


def test_admin_department_and_designation_are_saved(admin):
    client = client_for(admin)
    res = client.patch(ADMIN_ME, {"department": "Nursing Operations", "designation": "Clinical Administrator"},
                       format="json")
    assert res.status_code == 200, res.data
    profile = AdminProfile.objects.get(pk=admin.pk)
    assert profile.department == "Nursing Operations" and profile.designation == "Clinical Administrator"
    assert client_for(admin).get(ADMIN_ME).data["user"]["designation"] == "Clinical Administrator"


def test_fields_of_other_roles_are_ignored(patient, admin):
    client_for(patient).patch(ME, {"department": "Hacked"}, format="json")
    assert client_for(patient).get(ME).data["user"]["department"] == ""
    client_for(admin).patch(ADMIN_ME, {"address": "Somewhere 123"}, format="json")
    assert not PatientProfile.objects.filter(user=patient, address="Somewhere 123").exists()


def test_update_is_audited_without_values(patient):
    client_for(patient).patch(ME, {"address": "Flat 4, Lake View, Hyderabad"}, format="json")
    log = AuditLog.objects.get(action="user.profile_updated")
    assert log.metadata == {"fields": ["address"]}


# ---- email and mobile ----------------------------------------------------------------------------

def test_email_and_mobile_change_with_current_password(patient):
    client = client_for(patient)
    res = client.patch(ME, {"email": "New.Mail@Example.com", "phone": "+91 91234 56789",
                            "currentPassword": PASSWORD}, format="json")
    assert res.status_code == 200, res.data
    patient.refresh_from_db()
    assert patient.email == "new.mail@example.com" and patient.phone == "+919123456789"
    # The new email and the new mobile number both sign in.
    assert sign_in(APIClient(), "new.mail@example.com").status_code == 200
    assert sign_in(APIClient(), "9123456789").status_code == 200


@pytest.mark.parametrize("password, message", [
    (None, "Enter your current password"),
    ("wrong-password", "incorrect"),
])
def test_email_change_needs_the_right_current_password(patient, password, message):
    body = {"email": "new@example.com"}
    if password:
        body["currentPassword"] = password
    res = client_for(patient).patch(ME, body, format="json")
    assert res.status_code == 400
    assert message in str(res.data["errors"]["currentPassword"])
    patient.refresh_from_db()
    assert patient.email == "ananya@example.com"


def test_same_email_and_mobile_need_no_password(patient):
    res = client_for(patient).patch(ME, {"email": "ANANYA@example.com", "phone": "98765 43210",
                                         "fullName": "Ananya Rao"}, format="json")
    assert res.status_code == 200, res.data


def test_email_and_mobile_must_be_unique(patient):
    make_user(Role.PATIENT, email="taken@example.com", phone="9123456780")
    client = client_for(patient)
    res = client.patch(ME, {"email": "Taken@Example.com", "currentPassword": PASSWORD}, format="json")
    assert res.status_code == 400 and "already used" in str(res.data["errors"]["email"])
    res = client.patch(ME, {"phone": "9123456780", "currentPassword": PASSWORD}, format="json")
    assert res.status_code == 400 and "already used" in str(res.data["errors"]["phone"])


@pytest.mark.parametrize("body, field", [
    ({"fullName": "R2D2"}, "fullName"),
    ({"email": "not-an-email"}, "email"),
    ({"phone": "12345"}, "phone"),
    ({"address": "x" * 501}, "address"),
])
def test_invalid_values_are_rejected(patient, body, field):
    res = client_for(patient).patch(ME, {**body, "currentPassword": PASSWORD}, format="json")
    assert res.status_code == 400
    assert field in res.data["errors"]


# ---- security ----------------------------------------------------------------------------------

def test_role_and_permissions_cannot_be_changed(patient):
    res = client_for(patient).patch(ME, {"role": "admin", "is_staff": True, "is_superuser": True,
                                         "fullName": "Ananya Rao"}, format="json")
    assert res.status_code == 200
    patient.refresh_from_db()
    assert patient.role == Role.PATIENT and not patient.is_staff and not patient.is_superuser


def test_user_id_in_the_request_cannot_edit_someone_else(patient):
    other = make_user(Role.PATIENT, email="other@example.com", phone="9123456781", full_name="Other Person")
    client_for(patient).patch(ME, {"id": str(other.id), "user": str(other.id), "fullName": "Changed Name"},
                              format="json")
    other.refresh_from_db()
    patient.refresh_from_db()
    assert other.full_name == "Other Person"   # untouched
    assert patient.full_name == "Changed Name"  # only the signed-in account changed


def test_signed_out_cannot_edit():
    assert APIClient().patch(ME, {"fullName": "Nobody Here"}, format="json").status_code == 401


# ---- profile photo -----------------------------------------------------------------------------

def test_photo_upload_as_file(patient):
    photo = SimpleUploadedFile("me.png", PNG, content_type="image/png")
    res = client_for(patient).patch(ME, {"avatar": photo, "fullName": "Ananya Rao"}, format="multipart")
    assert res.status_code == 200, res.data
    assert res.data["user"]["avatar"].startswith("data:image/png;base64,")
    assert User.objects.get(pk=patient.pk).avatar.startswith("data:image/png;base64,")


def test_photo_as_data_url_and_removal(patient):
    client = client_for(patient)
    assert client.patch(ME, {"avatar": JPEG_DATA_URL}, format="json").status_code == 200
    assert User.objects.get(pk=patient.pk).avatar == JPEG_DATA_URL
    assert client.patch(ME, {"avatar": ""}, format="json").status_code == 200
    assert User.objects.get(pk=patient.pk).avatar == ""


@pytest.mark.parametrize("name, content", [
    ("notes.txt", b"just some text"),
    ("fake.jpg", b"<script>alert(1)</script>"),      # wrong content, image name
    ("big.jpg", b"\xff\xd8\xff" + b"\x00" * (500 * 1024)),  # over 500 KB
])
def test_bad_photo_files_are_rejected(patient, name, content):
    upload = SimpleUploadedFile(name, content, content_type="image/jpeg")
    res = client_for(patient).patch(ME, {"avatar": upload}, format="multipart")
    assert res.status_code == 400 and "avatar" in res.data["errors"]
    assert User.objects.get(pk=patient.pk).avatar == ""


def test_data_url_whose_content_is_not_the_claimed_type_is_rejected(patient):
    fake = "data:image/png;base64," + base64.b64encode(JPEG).decode()  # says PNG, is JPEG
    res = client_for(patient).patch(ME, {"avatar": fake}, format="json")
    assert res.status_code == 400


# ---- existing behaviour still works -------------------------------------------------------------

def test_login_response_and_me_include_profile_fields(patient):
    client = APIClient()
    res = sign_in(client, "ananya@example.com")
    assert res.status_code == 200
    assert {"address", "department", "designation"} <= set(res.data["user"])
    assert client.get(ME).data["user"]["email"] == "ananya@example.com"
