"""The service catalogue: the nursing services a patient can book."""
from django.db import models

from apps.common.models import BaseModel


class Service(BaseModel):
    # Short stable code, e.g. "srv-1". The website used these codes before the catalogue moved here.
    code = models.SlugField(max_length=30, unique=True)
    name = models.CharField(max_length=150, unique=True)
    category = models.CharField(max_length=100, blank=True)
    short_description = models.TextField(blank=True)
    # Only active services appear in the booking form and can be booked.
    is_active = models.BooleanField(default=True, db_index=True)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = "services"
        ordering = ("display_order", "name")

    def __str__(self):
        return self.name
