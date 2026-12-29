"""Serializers for the Applications app. Field names are camelCase, like the rest of the API."""
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from apps.authentication.serializers import check_password_rules
from apps.common.fields import PersonNameField, PhoneField
from apps.common.validators import format_indian_mobile
from apps.nurses.models import has_account_password
from apps.users.models import User
from apps.users.selectors import email_is_registered

from .messages import APPLICANT_STATUS
from .models import ApplicationStatus
from .validators import validate_resume


def _clean_text(value, message):
    value = " ".join((value or "").split())
    if not value:
        raise serializers.ValidationError(message)
    return value


class ApplicationSubmitSerializer(serializers.Serializer):
    """The public job application form (multipart/form-data, with the résumé file)."""

    fullName = PersonNameField()
    email = serializers.EmailField(max_length=254)
    phone = PhoneField()
    qualification = serializers.CharField(max_length=120)
    experience = serializers.CharField(max_length=120)
    location = serializers.CharField(max_length=80)
    jobId = serializers.CharField(max_length=60, required=False, allow_blank=True, default="")
    jobTitle = serializers.CharField(max_length=160, required=False, allow_blank=True, default="")
    resume = serializers.FileField()

    def validate_email(self, value):
        return value.strip().lower()

    def validate_qualification(self, value):
        return _clean_text(value, "Qualification is required.")

    def validate_experience(self, value):
        return _clean_text(value, "Experience is required.")

    def validate_location(self, value):
        return _clean_text(value, "Current location is required.")

    def validate_resume(self, value):
        try:
            validate_resume(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages) from None
        return value


def _status_value(value):
    """Accepts 'email_sent' or the label the admin screen shows ('Email Sent')."""
    key = str(value or "").strip().lower().replace(" ", "_").replace("-", "_")
    if key not in ApplicationStatus.values:
        raise serializers.ValidationError(f"Unknown status '{value}'.")
    return key


class StatusFilterField(serializers.CharField):
    def to_internal_value(self, data):
        return _status_value(super().to_internal_value(data))


class StatusChangeSerializer(serializers.Serializer):
    status = StatusFilterField()
    rejectionReason = serializers.CharField(required=False, allow_blank=True, default="", max_length=1000)
    # Optional on approval: what the nurse profile lists as specialization (defaults to the job title).
    specialization = serializers.CharField(required=False, allow_blank=True, default="", max_length=120)

class NurseCredentialsSerializer(serializers.Serializer):
    """Login email and temporary password chosen by an admin for an approved nurse account."""

    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)
    confirmPassword = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)

    def validate_email(self, value):
        value = value.strip().lower()
        user = self.context["user"]
        if email_is_registered(value, exclude_user=user):
            raise serializers.ValidationError("This login email is already in use.")
        return value

    def validate(self, attrs):
        if attrs["password"] != attrs["confirmPassword"]:
            raise serializers.ValidationError({"confirmPassword": "Passwords do not match."})
        user = self.context["user"]
        candidate = User(
            email=attrs["email"],
            full_name=user.nurse_credentials.full_name,
            phone=user.nurse_credentials.phone,
        )
        check_password_rules(attrs["password"], candidate)
        return attrs


class EmailPreviewQuerySerializer(serializers.Serializer):
    status = StatusFilterField()


class ApplicationListFilterSerializer(serializers.Serializer):
    status = serializers.CharField(required=False, allow_blank=True)
    search = serializers.CharField(required=False, allow_blank=True, max_length=100)

    def validate_status(self, value):
        if not value or value.lower() == "all":
            return ""
        return _status_value(value)


# (account switched on?, password set?) -> what the admin sees
ACCOUNT_STATUS = {
    (True, True): "active",
    (True, False): "pending_setup",
    (False, True): "inactive",
    (False, False): "inactive",
}


class ApplicationSerializer(serializers.Serializer):
    """One application as the admin dashboard sees it."""

    id = serializers.UUIDField()
    candidateName = serializers.CharField(source="full_name")
    email = serializers.EmailField()
    phone = serializers.SerializerMethodField()
    qualification = serializers.CharField()
    experience = serializers.CharField()
    location = serializers.CharField()
    jobId = serializers.CharField(source="job_id")
    jobTitle = serializers.CharField(source="job_title")
    resumeFileName = serializers.CharField(source="resume_name")
    resumeFileSize = serializers.IntegerField(source="resume_size")
    hasResumeFile = serializers.SerializerMethodField()
    status = serializers.CharField()
    statusLabel = serializers.CharField(source="get_status_display")
    rejectionReason = serializers.CharField(source="rejection_reason")
    reviewedBy = serializers.SerializerMethodField()
    nurseId = serializers.SerializerMethodField()
    accountStatus = serializers.SerializerMethodField()
    createdAt = serializers.DateTimeField(source="created_at")
    updatedAt = serializers.DateTimeField(source="updated_at")

    def get_phone(self, obj):
        return format_indian_mobile(obj.phone)

    def get_hasResumeFile(self, obj):
        return bool(obj.resume)

    def get_reviewedBy(self, obj):
        return obj.reviewed_by.full_name if obj.reviewed_by else None

    def get_nurseId(self, obj):
        return obj.nurse_id or None

    def get_accountStatus(self, obj):
        """Read from the nurse's User (is_active + password set), never stored twice.

        None: no account yet. pending_setup: approved, but the nurse has not set a password, so they
        cannot sign in. active: can sign in. inactive: switched off by an admin.
        """
        user = getattr(obj, "user", None)
        return user and ACCOUNT_STATUS[user.is_active, has_account_password(user)]


class EmailLogSerializer(serializers.Serializer):
    email = serializers.EmailField()
    subject = serializers.CharField()
    emailType = serializers.CharField(source="email_type")
    deliveryStatus = serializers.CharField(source="delivery_status")
    errorMessage = serializers.CharField(source="error_message")
    sentAt = serializers.DateTimeField(source="sent_at")


class TrackRequestSerializer(serializers.Serializer):
    applicationId = serializers.CharField(max_length=64)
    email = serializers.EmailField(max_length=254)

    def validate_applicationId(self, value):
        return value.strip()

    def validate_email(self, value):
        return value.strip().lower()


class ApplicationTrackSerializer(serializers.Serializer):
    """The public Track Application answer: status only, no contact details, documents or staff names."""

    id = serializers.UUIDField()
    jobTitle = serializers.CharField(source="job_title")
    status = serializers.CharField()
    statusLabel = serializers.CharField(source="get_status_display")
    message = serializers.SerializerMethodField()
    rejectionReason = serializers.SerializerMethodField()
    submittedAt = serializers.DateTimeField(source="created_at")
    updatedAt = serializers.DateTimeField(source="updated_at")

    def get_message(self, obj):
        return APPLICANT_STATUS.get(obj.status, "")

    def get_rejectionReason(self, obj):
        # Already emailed to the applicant, so it is theirs to see.
        return obj.rejection_reason if obj.status == ApplicationStatus.REJECTED else ""


class ApplicationDetailSerializer(ApplicationSerializer):
    emailLogs = EmailLogSerializer(source="email_logs", many=True)
