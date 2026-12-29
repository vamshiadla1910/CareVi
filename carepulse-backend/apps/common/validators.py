"""Input validators: person names, phone numbers, images."""
import re
import unicodedata

from django.core.exceptions import ValidationError

_INDIAN_MOBILE = re.compile(r"^[6-9]\d{9}$")
# What may appear in a typed phone number: digits, spaces, '+', '-' and brackets. Nothing else.
_PHONE_TYPED = re.compile(r"^[0-9\s+\-()]*$")
_DATA_IMAGE = re.compile(r"^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$")
MAX_AVATAR_CHARS = 700_000  # ~500 KB image as base64
MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024
_IMAGE_SIGNATURES = (b"\xff\xd8\xff", b"\x89PNG\r\n\x1a\n")
_NAME_PUNCTUATION = set(" .'-")
NAME_ERROR = "Name may contain letters, spaces, dots, hyphens and apostrophes only."


def clean_person_name(value):
    """Collapse spaces and check the name. Letters from any script are allowed (Telugu, Hindi, English...).

    Indic scripts write vowel signs as combining marks, so Unicode marks are allowed after the first letter.
    """
    value = " ".join((value or "").split())
    if not value or unicodedata.category(value[0])[0] != "L":
        raise ValidationError(NAME_ERROR)
    for ch in value:
        if ch not in _NAME_PUNCTUATION and unicodedata.category(ch)[0] not in ("L", "M"):
            raise ValidationError(NAME_ERROR)
    return value


def normalize_indian_mobile(value):
    """Accept '9876543210', '+91 98765 43210', '09876543210' and return '+919876543210'."""
    value = value or ""
    if not _PHONE_TYPED.match(value):
        raise ValidationError("Enter a valid 10-digit Indian mobile number (starts with 6, 7, 8 or 9).")
    digits = re.sub(r"\D", "", value)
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


def validate_image_upload(file_obj):
    """Validate an uploaded JPG, PNG or WEBP image by size and content."""
    if not file_obj:
        raise ValidationError("An image file is required.")
    if file_obj.size > MAX_IMAGE_UPLOAD_BYTES:
        raise ValidationError("Image size must be 5 MB or smaller.")
    position = file_obj.tell()
    header = file_obj.read(16)
    file_obj.seek(position)
    is_webp = header[:4] == b"RIFF" and header[8:12] == b"WEBP"
    if not (is_webp or any(header.startswith(signature) for signature in _IMAGE_SIGNATURES)):
        raise ValidationError("Unsupported image format. Please upload a JPG, PNG, or WEBP image.")
