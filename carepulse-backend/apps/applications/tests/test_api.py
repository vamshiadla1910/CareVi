"""The full nurse job application workflow through the API:
submit -> under review -> shortlist -> approve (account created) -> set-password email -> nurse signs in."""
from unittest import mock

import pytest
from django.core import mail
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient

from apps.applications.models import (
    ApplicationStatusHistory,
    EmailNotificationLog,
    NurseApplication,
)
from apps.audit.models import AuditLog
from apps.authentication.tests.helpers import PASSWORD, link_params, make_user, sign_in
from apps.common.constants import Role
from apps.nurses.models import NurseProfile
from apps.users.models import User

pytestmark = pytest.mark.django_db

URL = "/api/v1/applications/"
PDF = b"%PDF-1.4\n%fake test resume\n"


@pytest.fixture(autouse=True)
def _private_media(settings, tmp_path):
    settings.PRIVATE_MEDIA_ROOT = tmp_path


@pytest.fixture
def admin_client():
    make_user(Role.ADMIN, email="admin@example.com", phone="9876500010")
    client = APIClient()
    assert sign_in(client, "admin@example.com").status_code == 200
    return client


def form(**overrides):
    data = {"fullName": "Sunita Sharma", "email": "Sunita@Example.com", "phone": "+91 91234 56780",
            "qualification": "B.Sc Nursing", "experience": "3 Years in ICU / Surgical Ward",
            "location": "Hyderabad", "jobId": "job-7", "jobTitle": "ICU Staff Nurse",
            "resume": SimpleUploadedFile("Sunita CV.pdf", PDF, content_type="application/pdf")}
    data.update(overrides)
    return data


def submit(client=None, **overrides):
    return (client or APIClient()).post(URL, form(**overrides), format="multipart")


def move(client, app_id, status, **extra):
    return client.patch(f"{URL}{app_id}/status/", {"status": status, **extra}, format="json")


# ---------------------------------------------------------------- the happy path

def test_full_workflow_from_application_to_nurse_sign_in(admin_client):
    # Steps 1-2: the nurse applies (no sign-in needed)
    res = submit()
    assert res.status_code == 201, res.data
    app_id = res.data["application"]["id"]
    application = NurseApplication.objects.get(pk=app_id)
    assert application.status == "submitted"
    assert application.email == "sunita@example.com" and application.phone == "+919123456780"
    assert application.resume_name == "Sunita CV.pdf"
    assert mail.outbox[-1].subject == "We received your CarePulse application"

    # Step 3-4: admin reviews, then shortlists (the admin screen's labels are accepted too)
    assert move(admin_client, app_id, "Under Review").status_code == 200
    assert move(admin_client, app_id, "shortlisted").status_code == 200

    # Steps 5-7: approve -> account created -> set-password email -> status Email Sent
    res = move(admin_client, app_id, "approved", specialization="ICU & Critical Care")
    assert res.status_code == 200, res.data
    assert res.data["emailSent"] is True
    detail = res.data["application"]
    assert detail["status"] == "email_sent"
    assert detail["nurseId"].startswith("CPN-")
    assert [h["newStatus"] for h in detail["statusHistory"]] == [
        "submitted", "under_review", "shortlisted", "approved", "email_sent"]
    assert detail["statusHistory"][-1]["changedBy"] == "System"
    assert [e["emailType"] for e in detail["emailLogs"]] == ["account_creation", "application_received"]

    user = User.objects.get(email="sunita@example.com")
    assert user.role == Role.NURSE and not user.has_usable_password()
    profile = NurseProfile.objects.get(user=user)
    assert profile.application_id == application.pk
    assert profile.specialization == "ICU & Critical Care" and profile.city == "Hyderabad"
    assert profile.qualification == "B.Sc Nursing" and profile.experience == "3 Years in ICU / Surgical Ward"

    welcome = mail.outbox[-1]
    assert welcome.subject == "Set your CarePulse password"  # the existing send_password_email
    assert welcome.to == ["sunita@example.com"] and profile.nurse_id in welcome.body
    assert "How to sign in" in welcome.body
    assert detail["accountStatus"] == "pending_setup"

    # Approval alone gives no access: the nurse cannot sign in before setting a password
    assert sign_in(APIClient(), "sunita@example.com").status_code == 400

    # The nurse sets a password from the link and signs in
    uid, token = link_params(welcome.body)
    nurse = APIClient()
    res = nurse.post("/api/v1/auth/password/reset/",
                     {"uid": uid, "token": token, "password": PASSWORD, "confirmPassword": PASSWORD},
                     format="json")
    assert res.status_code == 200, res.data
    login = sign_in(nurse, "sunita@example.com")
    assert login.status_code == 200 and login.data["user"]["role"] == "nurse"
    assert admin_client.get(f"{URL}{app_id}/").data["application"]["accountStatus"] == "active"

    assert AuditLog.objects.filter(action="application.approved").exists()


def test_admin_lists_filters_and_downloads_resume(admin_client):
    a = submit().data["application"]["id"]
    submit(email="other@example.com", phone="9123456781", fullName="Ravi Kumar")
    move(admin_client, a, "under_review")

    res = admin_client.get(URL, {"status": "Under Review"})
    assert res.status_code == 200
    assert res.data["count"] == 1 and res.data["applications"][0]["candidateName"] == "Sunita Sharma"
    assert res.data["statusCounts"]["submitted"] == 1 and res.data["statusCounts"]["under_review"] == 1

    assert admin_client.get(URL, {"search": "ravi"}).data["count"] == 1
    assert admin_client.get(URL, {"status": "All"}).data["count"] == 2

    res = admin_client.get(f"{URL}{a}/resume/")
    assert res.status_code == 200
    assert b"".join(res.streaming_content) == PDF
    assert 'filename="Sunita CV.pdf"' in res["Content-Disposition"]


# ---------------------------------------------------------------- rejection

def test_reject_needs_a_reason_and_emails_the_applicant(admin_client):
    app_id = submit().data["application"]["id"]
    res = move(admin_client, app_id, "rejected")
    assert res.status_code == 400 and "reason" in res.data["message"]

    res = move(admin_client, app_id, "rejected", rejectionReason="Registration certificate missing.")
    assert res.status_code == 200 and res.data["emailSent"] is True
    assert NurseApplication.objects.get(pk=app_id).rejection_reason == "Registration certificate missing."
    assert "Registration certificate missing." in mail.outbox[-1].body
    assert EmailNotificationLog.objects.filter(email_type="rejection", delivery_status="sent").exists()

    # Rejected is final
    assert move(admin_client, app_id, "under_review").status_code == 400
    assert not User.objects.filter(email="sunita@example.com").exists()


# ---------------------------------------------------------------- rules

def test_cannot_skip_steps(admin_client):
    app_id = submit().data["application"]["id"]
    res = move(admin_client, app_id, "approved")
    assert res.status_code == 400
    assert not User.objects.filter(email="sunita@example.com").exists()
    assert move(admin_client, app_id, "email_sent").status_code == 400


def test_only_admins_can_see_or_change_applications():
    app_id = submit().data["application"]["id"]
    anonymous = APIClient()
    assert anonymous.get(URL).status_code in (401, 403)
    assert anonymous.get(f"{URL}{app_id}/resume/").status_code in (401, 403)

    make_user(Role.NURSE, email="n@example.com", phone="9876500020")
    nurse = APIClient()
    sign_in(nurse, "n@example.com")
    assert nurse.get(URL).status_code == 403
    assert move(nurse, app_id, "under_review").status_code == 403


def test_duplicate_open_application_is_refused():
    assert submit().status_code == 201
    res = submit(resume=SimpleUploadedFile("cv.pdf", PDF))
    assert res.status_code == 400 and "already have an application" in res.data["message"]


def test_existing_account_cannot_apply():
    make_user(Role.PATIENT, email="sunita@example.com", phone="9876500030")
    res = submit()
    assert res.status_code == 400 and "already registered" in res.data["message"]


@pytest.mark.parametrize("name,content,message", [
    ("cv.exe", b"MZ....", "PDF or Word"),
    ("cv.pdf", b"<html>not a pdf</html>", "does not look like"),
    ("cv.pdf", b"%PDF-" + b"0" * (5 * 1024 * 1024), "under 5MB"),
])
def test_bad_resume_is_refused(name, content, message):
    res = submit(resume=SimpleUploadedFile(name, content))
    assert res.status_code == 400 and message in res.data["message"]
    assert not NurseApplication.objects.exists()


def test_missing_fields_are_refused():
    res = submit(qualification="  ", phone="12345")
    assert res.status_code == 400
    assert {"qualification", "phone"} <= set(res.data["errors"])


# ---------------------------------------------------------------- email failure and resend

def test_failed_account_email_keeps_approved_and_can_be_resent(admin_client):
    app_id = submit().data["application"]["id"]
    move(admin_client, app_id, "under_review")
    move(admin_client, app_id, "shortlisted")

    with mock.patch("apps.authentication.services.password_links.send_email", side_effect=OSError("SMTP down")):
        res = move(admin_client, app_id, "approved")
    assert res.status_code == 200 and res.data["emailSent"] is False
    assert res.data["application"]["status"] == "approved"
    log = EmailNotificationLog.objects.get(email_type="account_creation")
    assert log.delivery_status == "failed" and "SMTP down" in log.error_message
    assert User.objects.filter(email="sunita@example.com", role=Role.NURSE).exists()  # account kept

    res = admin_client.post(f"{URL}{app_id}/resend-email/")
    assert res.status_code == 200 and res.data["emailSent"] is True
    assert NurseApplication.objects.get(pk=app_id).status == "email_sent"
    assert ApplicationStatusHistory.objects.filter(application_id=app_id, new_status="email_sent").count() == 1


def test_approval_rolls_back_if_account_cannot_be_created(admin_client):
    app_id = submit().data["application"]["id"]
    move(admin_client, app_id, "under_review")
    move(admin_client, app_id, "shortlisted")
    # Someone registered with the same email while the application was being reviewed
    make_user(Role.PATIENT, email="sunita@example.com", phone="9876500040")

    res = move(admin_client, app_id, "approved")
    assert res.status_code == 400 and "already exists" in res.data["message"]
    assert NurseApplication.objects.get(pk=app_id).status == "shortlisted"
    assert not NurseProfile.objects.exists()


# ---------------------------------------------------------------- public Track Application

TRACK = f"{URL}track/"


def test_applicant_tracks_status_with_id_and_email(admin_client):
    app_id = submit().data["application"]["id"]
    move(admin_client, app_id, "under_review", remarks="Internal: call the previous employer")

    res = APIClient().post(TRACK, {"applicationId": app_id, "email": "SUNITA@example.com"}, format="json")
    assert res.status_code == 200, res.data
    data = res.data["application"]
    assert data["status"] == "under_review" and data["jobTitle"] == "ICU Staff Nurse"
    assert [s["status"] for s in data["steps"]] == ["submitted", "under_review"]
    # Nothing private: no contact details, documents, staff names or internal remarks
    body = str(res.data)
    for private in ("9123456780", "resume", "Internal", "admin@example.com", "Test Person"):
        assert private not in body


def test_track_gives_the_same_answer_for_wrong_id_or_wrong_email():
    app_id = submit().data["application"]["id"]
    client = APIClient()
    wrong_email = client.post(TRACK, {"applicationId": app_id, "email": "someone@else.com"}, format="json")
    wrong_id = client.post(TRACK, {"applicationId": "00000000-0000-0000-0000-000000000000",
                                   "email": "sunita@example.com"}, format="json")
    not_uuid = client.post(TRACK, {"applicationId": "APP-504", "email": "sunita@example.com"}, format="json")
    assert wrong_email.status_code == wrong_id.status_code == not_uuid.status_code == 400
    assert wrong_email.data == wrong_id.data == not_uuid.data


def test_track_shows_rejection_reason_to_the_applicant(admin_client):
    app_id = submit().data["application"]["id"]
    move(admin_client, app_id, "rejected", rejectionReason="Registration not verified.")
    res = APIClient().post(TRACK, {"applicationId": app_id, "email": "sunita@example.com"}, format="json")
    assert res.data["application"]["rejectionReason"] == "Registration not verified."


def test_track_is_rate_limited():
    from apps.applications.throttles import ApplicationTrackThrottle
    with mock.patch.object(ApplicationTrackThrottle, "THROTTLE_RATES",
                           {"application_track": "3/hour"}):
        client = APIClient()
        codes = [client.post(TRACK, {"applicationId": "x", "email": "a@b.com"}, format="json").status_code
                 for _ in range(4)]
    assert codes == [400, 400, 400, 429]


def test_double_click_is_stopped_by_the_database():
    """Two identical forms at the same moment both pass the rule check; the unique constraint stops the second."""
    assert submit().status_code == 201
    with mock.patch("apps.applications.services.submission.has_open_application", return_value=False):
        res = submit()
    assert res.status_code == 400 and "already have an application" in res.data["message"]
    assert NurseApplication.objects.count() == 1
