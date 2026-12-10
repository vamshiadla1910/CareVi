"""Celery tasks for authentication."""
from datetime import timedelta

from celery import shared_task
from django.utils import timezone

from .models import OTPCode


@shared_task
def clean_expired_otps():
    """Hourly: remove OTP records more than a day past expiry."""
    deleted, _ = OTPCode.objects.filter(expires_at__lt=timezone.now() - timedelta(days=1)).delete()
    return deleted
