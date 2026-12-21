"""Nurse job applications: the application, its status history, and the emails sent about it.

The nurse account made on approval lives in apps.nurses (NurseProfile.application links back here).
"""
import os
import uuid

from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.common.models import BaseModel, UUIDModel
from apps.common.storage import private_storage


class ApplicationStatus(models.TextChoices):
    SUBMITTED = "submitted", "Submitted"
    UNDER_REVIEW = "under_review", "Under Review"
    SHORTLISTED = "shortlisted", "Shortlisted"
    REJECTED = "rejected", "Rejected"
    APPROVED = "approved", "Approved"          # account created, email not (yet) delivered
    EMAIL_SENT = "email_sent", "Email Sent"    # set-password email delivered to the nurse


# An application in one of these blocks a new one with the same email or mobile number.
OPEN_STATUSES = (ApplicationStatus.SUBMITTED, ApplicationStatus.UNDER_REVIEW, ApplicationStatus.SHORTLISTED)


def resume_upload_path(instance, filename):
    """Random file name: the original name is kept in resume_name, never used on disk."""
    ext = os.path.splitext(filename)[1].lower()
    return f"applications/resumes/{timezone.now():%Y/%m}/{uuid.uuid4().hex}{ext}"


class NurseApplication(BaseModel):
    """nurse_applications: what the nurse typed in the job application form, plus its current status."""

    full_name = models.CharField(max_length=120)
    email = models.EmailField(db_index=True)
    phone = models.CharField(max_length=13, db_index=True)  # E.164, e.g. +919876543210
    qualification = models.CharField(max_length=120)
    experience = models.CharField(max_length=120)  # free text, e.g. "3 Years in ICU"
    location = models.CharField(max_length=80)
    job_id = models.CharField(max_length=60, blank=True)
    job_title = models.CharField(max_length=160, blank=True)

    resume = models.FileField(upload_to=resume_upload_path, storage=private_storage, max_length=255)
    resume_name = models.CharField(max_length=255)  # original file name, for the download
    resume_size = models.PositiveIntegerField(default=0)

    status = models.CharField(max_length=20, choices=ApplicationStatus.choices,
                              default=ApplicationStatus.SUBMITTED, db_index=True)
    rejection_reason = models.TextField(blank=True)
    reviewed_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True,
                                    on_delete=models.SET_NULL, related_name="+")

    class Meta:
        db_table = "nurse_applications"
        ordering = ["-created_at"]
        constraints = [
            # Database-level guard against double submissions (for example a double click).
            models.UniqueConstraint(fields=["email"], condition=models.Q(status__in=OPEN_STATUSES),
                                    name="one_open_application_per_email"),
            models.UniqueConstraint(fields=["phone"], condition=models.Q(status__in=OPEN_STATUSES),
                                    name="one_open_application_per_phone"),
        ]

    def __str__(self):
        return f"{self.full_name} – {self.job_title or 'General'} ({self.get_status_display()})"


class ApplicationStatusHistory(UUIDModel):
    """application_status_history: one row per status change. Never edited."""

    application = models.ForeignKey(NurseApplication, on_delete=models.CASCADE, related_name="status_history")
    previous_status = models.CharField(max_length=20, choices=ApplicationStatus.choices, blank=True)
    new_status = models.CharField(max_length=20, choices=ApplicationStatus.choices)
    changed_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True,
                                   on_delete=models.SET_NULL, related_name="+")  # empty = the system
    remarks = models.TextField(blank=True)
    changed_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = "application_status_history"
        ordering = ["changed_at"]
        verbose_name_plural = "application status history"


class EmailType(models.TextChoices):
    APPLICATION_RECEIVED = "application_received", "Application Received"
    ACCOUNT_CREATION = "account_creation", "Account Creation"
    REJECTION = "rejection", "Rejection"


class DeliveryStatus(models.TextChoices):
    SENT = "sent", "Sent"
    FAILED = "failed", "Failed"


class EmailNotificationLog(UUIDModel):
    """email_notification_logs: every automated email about an application, sent or failed.

    The body is never stored: an account-creation email contains a set-password link.
    """

    application = models.ForeignKey(NurseApplication, on_delete=models.CASCADE, related_name="email_logs")
    nurse = models.ForeignKey("nurses.NurseProfile", null=True, blank=True, on_delete=models.SET_NULL,
                              related_name="email_logs")
    email = models.EmailField()
    subject = models.CharField(max_length=200)
    email_type = models.CharField(max_length=30, choices=EmailType.choices)
    delivery_status = models.CharField(max_length=10, choices=DeliveryStatus.choices)
    error_message = models.TextField(blank=True)
    sent_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = "email_notification_logs"
        ordering = ["-sent_at"]
