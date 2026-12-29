import base64
import binascii

from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from apps.common.constants import Role
from apps.common.validators import (
    clean_person_name,
    format_indian_mobile,
    normalize_indian_mobile,
    validate_avatar_data_url,
)
from apps.nurses.models import (
    account_avatar,
    account_email,
    account_field,
    account_name,
    account_phone,
    check_account_password,
)
from apps.users.selectors import email_is_registered, phone_is_registered

from .models import User

# Largest photo accepted (the website shrinks photos to about 30 KB before sending them).
MAX_AVATAR_BYTES = 500 * 1024
PHOTO_TYPE_ERROR = "The profile photo must be a JPG, PNG or WEBP image."
PHOTO_SIZE_ERROR = "The profile photo must be 500 KB or smaller."


# image type -> does the file start like one? (judged by content, not by its name)
IMAGE_SIGNATURES = {
    "jpeg": lambda data: data[:3] == b"\xff\xd8\xff",
    "png": lambda data: data[:8] == b"\x89PNG\r\n\x1a\n",
    "webp": lambda data: data[:4] == b"RIFF" and data[8:12] == b"WEBP",
}


def image_kind(data):
    """'jpeg' / 'png' / 'webp', or None for anything else."""
    return next((kind for kind, matches in IMAGE_SIGNATURES.items() if matches(data)), None)


# role -> the related profile that holds its extra fields
PROFILE_OF_ROLE = {Role.PATIENT: "patient_profile", Role.ADMIN: "admin_profile"}


class UserSerializer(serializers.ModelSerializer):
    """The signed-in user as the website sees it (camelCase, like the frontend)."""

    name = serializers.SerializerMethodField()
    fullName = serializers.SerializerMethodField()
    email = serializers.SerializerMethodField()
    avatar = serializers.SerializerMethodField()
    phone = serializers.SerializerMethodField()
    joinedDate = serializers.DateTimeField(source="date_joined", format="%B %Y", read_only=True)
    address = serializers.SerializerMethodField()
    department = serializers.SerializerMethodField()
    designation = serializers.SerializerMethodField()
    nurseId = serializers.SerializerMethodField()
    specialization = serializers.SerializerMethodField()
    qualification = serializers.SerializerMethodField()
    experience = serializers.SerializerMethodField()
    city = serializers.SerializerMethodField()
    preferredShift = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "name", "fullName", "email", "phone", "role", "avatar", "joinedDate",
                  "address", "department", "designation", "nurseId", "specialization", "qualification",
                  "experience", "city", "preferredShift"]
        read_only_fields = fields

    def get_phone(self, obj):
        return format_indian_mobile(account_phone(obj))

    def get_email(self, obj):
        return account_email(obj)

    def get_name(self, obj):
        return account_name(obj)

    def get_fullName(self, obj):
        return account_name(obj)

    def get_avatar(self, obj):
        return account_avatar(obj)

    def _profile_value(self, user, name):
        """A field from the profile of the user's own role; "" when that role does not have it."""
        profile = getattr(user, PROFILE_OF_ROLE.get(user.role, ""), None)
        return getattr(profile, name, "")

    def get_address(self, obj):
        return self._profile_value(obj, "address")

    def get_department(self, obj):
        return self._profile_value(obj, "department")

    def get_designation(self, obj):
        return self._profile_value(obj, "designation")

    def _nurse_value(self, user, field):
        fields = {
            "nurse_id": "nurse_id",
            "specialization": "specialization",
            "nurse_qualification": "qualification",
            "nurse_experience": "experience",
            "city": "city",
            "preferred_shift": "preferred_shift",
        }
        return account_field(user, fields[field]) if user.role == Role.NURSE else ""

    def get_nurseId(self, obj):
        return self._nurse_value(obj, "nurse_id")

    def get_specialization(self, obj):
        return self._nurse_value(obj, "specialization")

    def get_qualification(self, obj):
        return self._nurse_value(obj, "nurse_qualification")

    def get_experience(self, obj):
        return self._nurse_value(obj, "nurse_experience")

    def get_city(self, obj):
        return self._nurse_value(obj, "city")

    def get_preferredShift(self, obj):
        return self._nurse_value(obj, "preferred_shift")


class AvatarField(serializers.Field):
    """A profile photo sent as an uploaded file (multipart/form-data) or as a data URL string.

    Either way the image is checked by its content (JPEG, PNG or WEBP only) and size.
    """

    def to_internal_value(self, value):
        if isinstance(value, str):
            return self._from_data_url(value)
        if hasattr(value, "read") and hasattr(value, "size"):
            return self._from_upload(value)
        raise serializers.ValidationError(PHOTO_TYPE_ERROR)

    def to_representation(self, value):
        return value

    def _from_upload(self, upload):
        if upload.size > MAX_AVATAR_BYTES:
            raise serializers.ValidationError(PHOTO_SIZE_ERROR)
        data = upload.read(MAX_AVATAR_BYTES + 1)
        if len(data) > MAX_AVATAR_BYTES:
            raise serializers.ValidationError(PHOTO_SIZE_ERROR)
        kind = image_kind(data)
        if kind is None:
            raise serializers.ValidationError(PHOTO_TYPE_ERROR)
        return f"data:image/{kind};base64,{base64.b64encode(data).decode('ascii')}"

    def _from_data_url(self, value):
        if value == "":
            return ""
        try:
            validate_avatar_data_url(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages[0]) from None
        header, _, encoded = value.partition(",")
        try:
            data = base64.b64decode(encoded, validate=True)
        except (binascii.Error, ValueError):
            raise serializers.ValidationError(PHOTO_TYPE_ERROR) from None
        if len(data) > MAX_AVATAR_BYTES:
            raise serializers.ValidationError(PHOTO_SIZE_ERROR)
        # The content must really be the type the header claims.
        if image_kind(data) != header[len("data:image/"):].split(";")[0]:
            raise serializers.ValidationError(PHOTO_TYPE_ERROR)
        return value


class ProfileUpdateSerializer(serializers.Serializer):
    """Fields a signed-in user may change on their own profile.

    The account is always request.user (from the login cookie). Fields such as role, is_staff or an
    id are not listed here, so they are ignored if sent. Changing the email or mobile number (both
    are sign-in names) needs the current password.
    """

    fullName = serializers.CharField(min_length=3, max_length=120, required=False)
    email = serializers.EmailField(max_length=254, required=False)
    phone = serializers.CharField(max_length=20, required=False)
    avatar = AvatarField(required=False)
    # Patient accounts only
    address = serializers.CharField(max_length=500, required=False, allow_blank=True)
    # Admin accounts only
    department = serializers.CharField(max_length=120, required=False, allow_blank=True)
    designation = serializers.CharField(max_length=120, required=False, allow_blank=True)
    currentPassword = serializers.CharField(required=False, allow_blank=True, trim_whitespace=False,
                                            write_only=True, max_length=128)

    def validate_fullName(self, value):
        try:
            return clean_person_name(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages[0]) from None

    def validate_email(self, value):
        value = value.strip().lower()
        user = self.context["request"].user
        if email_is_registered(value, exclude_user=user):
            raise serializers.ValidationError("This email address is already used by another account.")
        return value

    def validate_phone(self, value):
        try:
            value = normalize_indian_mobile(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages[0]) from None
        user = self.context["request"].user
        if phone_is_registered(value, exclude_user=user):
            raise serializers.ValidationError("This mobile number is already used by another account.")
        return value

    def validate(self, data):
        user = self.context["request"].user
        changes_sign_in = (("email" in data and data["email"] != account_email(user))
                           or ("phone" in data and data["phone"] != account_phone(user)))
        if changes_sign_in:
            current = data.get("currentPassword") or ""
            if not current:
                raise serializers.ValidationError(
                    {"currentPassword": "Enter your current password to change your email or mobile number."})
            if not check_account_password(user, current):
                raise serializers.ValidationError({"currentPassword": "Your current password is incorrect."})
        data.pop("currentPassword", None)
        return data
