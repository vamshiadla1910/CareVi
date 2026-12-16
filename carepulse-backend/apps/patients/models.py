"""Patient (requester) details, linked one-to-one to a User with role=patient."""
from django.conf import settings
from django.db import models

from apps.common.models import BaseModel


class PatientProfile(BaseModel):
    class Gender(models.TextChoices):
        FEMALE = "female", "Female"
        MALE = "male", "Male"
        OTHER = "other", "Other"
        UNDISCLOSED = "undisclosed", "Prefer not to say"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="patient_profile"
    )
    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=12, choices=Gender.choices, blank=True)
    # Home address for nurse visits, edited on the patient's profile page.
    address = models.CharField(max_length=500, blank=True)
    # SavedAddress and Guardian (see docs) are separate tables, added with the request flow.

    def __str__(self):
        return f"Patient: {self.user.full_name}"
