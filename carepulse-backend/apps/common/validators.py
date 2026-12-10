"""Input validators: phone numbers, images."""
import re

from django.core.exceptions import ValidationError

_INDIAN_MOBILE = re.compile(r"^[6-9]\d{9}$")
_DATA_IMAGE = re.compile(r"^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$")
MAX_AVATAR_CHARS = 700_000  # ~500 KB image as base64


def normalize_indian_mobile(value):
    """Accept '9876543210', '+91 98765 43210', '09876543210' and return '+919876543210'."""
    digits = re.sub(r"\D", "", value or "")
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    elif len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    if not _INDIAN_MOBILE.match(digits):
        raise ValidationError("Enter a valid 10-digit Indian mobile number (starts with 6, 7, 8 or 9).")
    return f"+91{digits}"


def format_indian_mobile(e164):
    """'+919876543210' -> '+91 98765 43210' (the format the website shows)."""
    if not e164 or not e164.startswith("+91") or len(e164) != 13:
        return e164 or ""
    d = e164[3:]
    return f"+91 {d[:5]} {d[5:]}"


def validate_avatar_data_url(value):
    if not value:
        return
    if len(value) > MAX_AVATAR_CHARS:
        raise ValidationError("Profile photo is too large.")
    if not _DATA_IMAGE.match(value):
        raise ValidationError("Profile photo must be a JPG, PNG or WEBP image.")
