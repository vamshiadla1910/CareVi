"""Write actions for patient profiles."""
from .models import PatientProfile


def create_patient_profile(*, user):
    return PatientProfile.objects.create(user=user)
