"""Turn review JSON into checked data (input) and reviews into JSON (output)."""
import re

from django.utils.html import strip_tags
from rest_framework import serializers

from apps.catalog.serializers import ServiceField

from .models import Review

COMMENT_MIN, COMMENT_MAX = 15, 600
# Emoji and pictographs are removed from comments (plain text only, like the other forms).
_EMOJI = re.compile(r"[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200D]")


class ReviewCreateSerializer(serializers.Serializer):
    """What a patient sends. No name or user field: the reviewer is always the signed-in account."""

    service = ServiceField()
    rating = serializers.IntegerField(min_value=1, max_value=5, error_messages={
        "min_value": "Choose a rating from 1 to 5 stars.", "max_value": "Choose a rating from 1 to 5 stars.",
        "invalid": "Choose a rating from 1 to 5 stars.", "required": "Choose a rating from 1 to 5 stars."})
    comment = serializers.CharField(max_length=COMMENT_MAX * 2, trim_whitespace=True)

    def validate_comment(self, value):
        clean = " ".join(_EMOJI.sub("", strip_tags(value)).split())
        if len(clean) < COMMENT_MIN:
            raise serializers.ValidationError(f"Please write at least {COMMENT_MIN} characters about your experience.")
        if len(clean) > COMMENT_MAX:
            raise serializers.ValidationError(f"Please keep your review under {COMMENT_MAX} characters.")
        return clean


class ReviewSerializer(serializers.ModelSerializer):
    """Full review, for admins (and for the patient right after submitting)."""

    patient_name = serializers.CharField(source="user.full_name", read_only=True)
    patient_email = serializers.EmailField(source="user.email", read_only=True)
    service_id = serializers.UUIDField(source="service.id", read_only=True)
    service_name = serializers.CharField(source="service.name", read_only=True)
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Review
        fields = ("id", "reference", "patient_name", "patient_email", "service_id", "service_name",
                  "rating", "comment", "status", "status_label", "created_at", "reviewed_at")
        read_only_fields = fields


def public_name(full_name):
    """"Ravi Kumar" -> "Ravi K." (the public page never shows full names, emails or phones)."""
    parts = (full_name or "").split()
    if not parts:
        return "CarePulse Patient"
    return parts[0] if len(parts) == 1 else f"{parts[0]} {parts[-1][0]}."


class PublicReviewSerializer(serializers.ModelSerializer):
    """Approved reviews for the website: no email, phone or full name."""

    display_name = serializers.SerializerMethodField()
    service_name = serializers.CharField(source="service.name", read_only=True)

    class Meta:
        model = Review
        fields = ("reference", "display_name", "service_name", "rating", "comment", "created_at")
        read_only_fields = fields

    def get_display_name(self, review):
        return public_name(review.user.full_name)


class ReviewStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Review.Status.choices)
