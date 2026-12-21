"""Private file storage: files that must never be reachable by a public URL (résumés, ID documents).

Files are kept under PRIVATE_MEDIA_ROOT, outside MEDIA_ROOT, so the /media/ route can never serve them.
They are only sent through views that check permissions first (see FileResponse in each app).
"""
import os

from django.conf import settings
from django.core.files.storage import FileSystemStorage
from django.utils.deconstruct import deconstructible


@deconstructible
class PrivateMediaStorage(FileSystemStorage):
    # Read the setting every time, so tests can point it at a temporary folder.
    @property
    def base_location(self):
        return self._value_or_setting(self._location, settings.PRIVATE_MEDIA_ROOT)

    @property
    def location(self):
        return os.path.abspath(self.base_location)

    def url(self, name):
        raise ValueError("Private files have no public URL; serve them through a permission-checked view.")


private_storage = PrivateMediaStorage()
