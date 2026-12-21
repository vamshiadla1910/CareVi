"""Résumé upload checks: PDF or Word only, at most 5 MB, and the content must match the extension."""
import os

from django.core.exceptions import ValidationError

MAX_RESUME_BYTES = 5 * 1024 * 1024

# First bytes of each allowed file type. A renamed .exe or .html is refused.
_SIGNATURES = {
    ".pdf": (b"%PDF-",),
    ".docx": (b"PK\x03\x04",),                        # DOCX is a ZIP archive
    ".doc": (b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1",),   # legacy Word (OLE2)
}


def validate_resume(file):
    ext = os.path.splitext(file.name or "")[1].lower()
    if ext not in _SIGNATURES:
        raise ValidationError("Please upload a PDF or Word (DOC/DOCX) file.")
    if file.size > MAX_RESUME_BYTES:
        raise ValidationError("File size must be under 5MB.")
    if file.size == 0:
        raise ValidationError("The uploaded file is empty.")
    file.seek(0)
    head = file.read(8)
    file.seek(0)
    if not head.startswith(_SIGNATURES[ext]):
        raise ValidationError("This file does not look like a real PDF or Word document.")
