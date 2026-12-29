"""The full nurse job application workflow through the API:
submit -> shortlist -> approve (account created) -> set-password email -> nurse signs in."""
from unittest import mock

import pytest
from django.core import mail
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient

from apps.applications.models import EmailNotificationLog, NurseApplication
from apps.audit.models import AuditLog
from apps.authentication.tests.helpers import PASSWORD, link_params, make_user, sign_in
from apps.common.constants import Role
from apps.nurses.models import NurseCredential

pytestmark = pytest.mark.django_db

URL = "/api/v1/applications/"
PDF = b"%PDF-1.4\n%fake test resume\n"


def nurse_user(email):
    return NurseCredential.objects.select_related("user").get(email=email).user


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
    pending_user = nurse_user("sunita@example.com")
    assert application.user_id == pending_user.pk
    assert pending_user.role == Role.NURSE and not pending_user.is_active
    assert not pending_user.has_usable_password()
    assert admin_client.get("/api/v1/nurses/").data["nurses"] == []
    assert mail.outbox[-1].subject == "We received your CarePulse application"

    # Step 3-4: admin shortlists, and the applicant is emailed (the admin screen's labels are accepted too)
    res = move(admin_client, app_id, "Shortlisted")
    assert res.status_code == 200 and res.data["emailSent"] is True
    assert "sunita@example.com" in res.data["message"]
    assert mail.outbox[-1].to == ["sunita@example.com"] and "shortlisted" in mail.outbox[-1].body

    # Steps 5-7: approve -> account created -> set-password email -> status Email Sent
    res = move(admin_client, app_id, "approved", specialization="ICU & Critical Care")
    assert res.status_code == 200, res.data
    assert res.data["emailSent"] is True
    detail = res.data["application"]
    assert detail["status"] == "email_sent"
    assert detail["nurseId"].startswith("CPN-")
    assert [e["emailType"] for e in detail["emailLogs"]] == [
        "account_creation", "shortlisted", "application_received"]

    user = nurse_user("sunita@example.com")
    assert user.role == Role.NURSE and not user.has_usable_password()
    assert user.pk == pending_user.pk and user.is_active
    profile = NurseApplication.objects.get(pk=app_id)
    assert profile.user_id == user.pk
    assert profile.specialization == "ICU & Critical Care" and profile.city == "Hyderabad"
    assert profile.nurse_qualification == "B.Sc Nursing"
    assert profile.nurse_experience == "3 Years in ICU / Surgical Ward"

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


def test_admin_creates_credentials_for_approved_nurse(admin_client):
    app_id = submit().data["application"]["id"]
    shortlisted = move(admin_client, app_id, "shortlisted")
    assert shortlisted.status_code == 200
    approved = move(admin_client, app_id, "approved")
    assert approved.status_code == 200
    nurse = nurse_user("sunita@example.com")
    assert not nurse.has_usable_password()
    login_email = "sunita.sharma@carevi.in"

    res = admin_client.post(
        f"{URL}{app_id}/create-credentials/",
        {"email": login_email, "password": PASSWORD, "confirmPassword": PASSWORD},
        format="json",
    )
    assert res.status_code == 200, res.data
    assert res.data["application"]["accountStatus"] == "active"
    nurse.refresh_from_db()
    assert nurse.nurse_credentials.email == login_email
    assert not nurse.has_usable_password()
    assert nurse.nurse_credentials.email == login_email
    assert nurse.nurse_credentials.check_password(PASSWORD)
    assert nurse.password != PASSWORD
    assert str(NurseApplication.objects.get(pk=app_id).user_id) == str(nurse.pk)
    roster = admin_client.get("/api/v1/nurses/").data["nurses"]
    assert len(roster) == 1
    assert roster[0]["applicationId"] == app_id
    assert roster[0]["email"] == login_email
    assert roster[0]["hasPassword"] is True
    application_record = NurseApplication.objects.get(pk=app_id)
    assert application_record.email == "sunita@example.com"
    assert sign_in(APIClient(), login_email, PASSWORD).status_code == 200
    assert AuditLog.objects.filter(action="nurse.credentials_created", target_id=str(nurse.pk)).exists()

    repeated = admin_client.post(
        f"{URL}{app_id}/create-credentials/",
        {"email": login_email, "password": "Other-Valid-Password-2026",
         "confirmPassword": "Other-Valid-Password-2026"},
        format="json",
    )
    assert repeated.status_code == 400
    nurse.refresh_from_db()
    assert nurse.nurse_credentials.check_password(PASSWORD)


def test_admin_cannot_create_credentials_before_approval(admin_client):
    app_id = submit().data["application"]["id"]
    nurse = nurse_user("sunita@example.com")
    res = admin_client.post(
        f"{URL}{app_id}/create-credentials/",
        {"email": "sunita.sharma@carevi.in", "password": PASSWORD, "confirmPassword": PASSWORD},
        format="json",
    )
    assert res.status_code == 400
    nurse.refresh_from_db()
    assert not nurse.is_active and not nurse.has_usable_password()


def test_admin_lists_filters_and_downloads_resume(admin_client):
    a = submit().data["application"]["id"]
    submit(email="other@example.com", phone="9123456781", fullName="Ravi Kumar")
    move(admin_client, a, "shortlisted")

    res = admin_client.get(URL, {"status": "Shortlisted"})
    assert res.status_code == 200
    assert res.data["count"] == 1 and res.data["applications"][0]["candidateName"] == "Sunita Sharma"
    assert res.data["statusCounts"]["submitted"] == 1 and res.data["statusCounts"]["shortlisted"] == 1
    assert "under_review" not in res.data["statusCounts"]
    assert admin_client.get(URL, {"status": "under_review"}).status_code == 400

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
    assert move(admin_client, app_id, "shortlisted").status_code == 400
    nurse = nurse_user("sunita@example.com")
    assert not nurse.is_active and not nurse.has_usable_password()
    assert NurseApplication.objects.get(pk=app_id).user_id == nurse.pk


# ---------------------------------------------------------------- rules

def test_cannot_skip_steps(admin_client):
    app_id = submit().data["application"]["id"]
    res = move(admin_client, app_id, "approved")
    assert res.status_code == 400
    nurse = nurse_user("sunita@example.com")
    assert not nurse.is_active and not nurse.has_usable_password()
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
    assert move(nurse, app_id, "shortlisted").status_code == 403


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
    move(admin_client, app_id, "shortlisted")

    with mock.patch("apps.authentication.services.password_links.send_email", side_effect=OSError("SMTP down")):
        res = move(admin_client, app_id, "approved")
    assert res.status_code == 200 and res.data["emailSent"] is False
    assert res.data["application"]["status"] == "approved"
    log = EmailNotificationLog.objects.get(email_type="account_creation")
    assert log.delivery_status == "failed" and "SMTP down" in log.error_message
    assert NurseCredential.objects.filter(email="sunita@example.com").exists()  # account kept

    res = admin_client.post(f"{URL}{app_id}/resend-email/")
    assert res.status_code == 200 and res.data["emailSent"] is True
    assert NurseApplication.objects.get(pk=app_id).status == "email_sent"


def test_rejected_applicant_can_reapply_with_same_pending_account(admin_client):
    app_id = submit().data["application"]["id"]
    previous_user = nurse_user("sunita@example.com")
    move(admin_client, app_id, "rejected", rejectionReason="Missing required qualification.")
    assert not previous_user.is_active and not previous_user.has_usable_password()

    res = submit(resume=SimpleUploadedFile("updated-cv.pdf", PDF))
    assert res.status_code == 201, res.data
    new_application = NurseApplication.objects.get(pk=res.data["application"]["id"])
    assert new_application.user_id == previous_user.pk
    assert NurseApplication.objects.get(pk=app_id).user_id is None
    assert NurseCredential.objects.filter(email="sunita@example.com").count() == 1


# ---------------------------------------------------------------- email preview (the popup before Send Mail)

def preview(client, app_id, status):
    return client.get(f"{URL}{app_id}/email-preview/", {"status": status})


@pytest.mark.parametrize("status", ["shortlisted", "rejected"])
def test_preview_is_exactly_the_email_that_is_sent(admin_client, status):
    app_id = submit().data["application"]["id"]
    sent_before = len(mail.outbox)
    res = preview(admin_client, app_id, status)
    assert res.status_code == 200, res.data
    email = res.data["email"]
    assert email["to"] == "sunita@example.com" and "Hello Sunita Sharma" in email["body"]
    assert email["delivered"] is False  # the test backend keeps emails in memory

    # Looking at the preview changes nothing
    assert len(mail.outbox) == sent_before
    assert NurseApplication.objects.get(pk=app_id).status == "submitted"

    move(admin_client, app_id, status, rejectionReason="Licence {expired}.")
    assert mail.outbox[-1].subject == email["subject"]
    assert mail.outbox[-1].body == email["body"].replace(email["reasonSlot"], "Licence {expired}.")


def test_approval_preview_does_not_change_pending_account_and_matches_email(admin_client):
    app_id = submit().data["application"]["id"]
    pending_user = nurse_user("sunita@example.com")
    assert preview(admin_client, app_id, "approved").status_code == 400  # not shortlisted yet
    move(admin_client, app_id, "shortlisted")
    email = preview(admin_client, app_id, "approved").data["email"]
    pending_user.refresh_from_db()
    assert not pending_user.is_active and not pending_user.has_usable_password()

    move(admin_client, app_id, "approved")
    pending_user.refresh_from_db()
    assert pending_user.is_active and not pending_user.has_usable_password()
    sent = mail.outbox[-1]
    assert sent.subject == email["subject"]
    # Same text, apart from the two lines that need the account: the link and the staff ID
    pairs = list(zip(email["body"].splitlines(), sent.body.splitlines(), strict=True))
    assert [a for a, b in pairs if a != b] == ["[A private set-password link is added here when you send]",
                                               "Staff ID: [Created when you send]"]


def test_preview_is_for_admins_and_real_moves_only(admin_client):
    app_id = submit().data["application"]["id"]
    assert preview(APIClient(), app_id, "shortlisted").status_code in (401, 403)
    assert preview(admin_client, app_id, "under_review").status_code == 400
    assert preview(admin_client, app_id, "email_sent").status_code == 400


@pytest.mark.parametrize("status", ["shortlisted", "rejected"])
def test_failed_email_keeps_the_status_and_can_be_resent(admin_client, status):
    app_id = submit().data["application"]["id"]
    assert admin_client.post(f"{URL}{app_id}/resend-email/").status_code == 400  # nothing to resend yet
    with mock.patch("apps.applications.services.emails.send_email", side_effect=OSError("SMTP down")):
        res = move(admin_client, app_id, status, rejectionReason="Not verified.")
    assert res.status_code == 200 and res.data["emailSent"] is False and "could not be sent" in res.data["message"]
    assert res.data["application"]["status"] == status

    res = admin_client.post(f"{URL}{app_id}/resend-email/")
    assert res.status_code == 200 and res.data["emailSent"] is True
    assert res.data["application"]["emailLogs"][0]["deliveryStatus"] == "sent"


# ---------------------------------------------------------------- public Track Application

TRACK = f"{URL}track/"


def test_applicant_tracks_status_with_id_and_email(admin_client):
    app_id = submit().data["application"]["id"]
    move(admin_client, app_id, "shortlisted")

    res = APIClient().post(TRACK, {"applicationId": app_id, "email": "SUNITA@example.com"}, format="json")
    assert res.status_code == 200, res.data
    data = res.data["application"]
    assert data["status"] == "shortlisted" and data["jobTitle"] == "ICU Staff Nurse"
    assert "steps" not in data
    # Nothing private: no contact details, documents, staff names
    body = str(res.data)
    for private in ("9123456780", "resume", "admin@example.com", "Test Person"):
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
    with (
        mock.patch("apps.applications.services.submission.has_open_application", return_value=False),
        mock.patch("apps.applications.services.submission.email_is_registered", return_value=False),
        mock.patch("apps.applications.services.submission.phone_is_registered", return_value=False),
    ):
        res = submit()
    assert res.status_code == 400 and "already have an application" in res.data["message"]
    assert NurseApplication.objects.count() == 1
