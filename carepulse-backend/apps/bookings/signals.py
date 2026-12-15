from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import ServiceRequest

@receiver(post_save, sender=ServiceRequest)
def service_request_created(sender, instance, created, **kwargs):
    # Kottha booking create ayyaka ikkada future lo SMS / Email / Notification pampochu
    # Ippudu emi cheyakunda vadileyy, kani file undali
    if created:
        print(f"New ServiceRequest created: {instance.id} - {instance.patientName} - {instance.status}")