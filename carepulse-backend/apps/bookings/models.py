from django.db import models
from django.conf import settings

class ServiceRequest(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
        ('ASSIGNED', 'Assigned'),
        ('COMPLETED', 'Completed'),
    ]

    patient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='service_requests'
    )

    patientName = models.CharField(max_length=100)
    phone = models.CharField(max_length=10)
    address = models.CharField(max_length=500)
    lat = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    lng = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    locationUrl = models.URLField(max_length=500, blank=True)

    serviceRequired = models.CharField(max_length=100)
    purpose = models.CharField(max_length=200)
    description = models.TextField()
    treatmentTime = models.CharField(max_length=100)
    preferredDate = models.DateField(null=True, blank=True)

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    adminNote = models.TextField(blank=True)
    createdAt = models.DateTimeField(auto_now_add=True)
    updatedAt = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-createdAt']

    def __str__(self):
        return f"{self.patientName} - {self.serviceRequired} - {self.status}"