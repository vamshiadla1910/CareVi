"""Patient ratings and reviews of CarePulse services."""
import secrets

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from apps.common.models import BaseModel


def new_review_reference():
    """Readable, hard-to-guess reference such as REV-7K3Q9D."""
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    return "REV-" + "".join(secrets.choice(alphabet) for _ in range(6))


class Review(BaseModel):
    """id (UUID), created_at and updated_at come from BaseModel."""

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"      # waiting for the admin; not shown to the public
        APPROVED = "APPROVED", "Approved"   # shown on the website
        HIDDEN = "HIDDEN", "Hidden"         # rejected or removed by the admin

    reference = models.CharField(max_length=12, unique=True, editable=False)
    # Always the signed-in patient who wrote it (never a name typed in the form).
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="reviews")
    service = models.ForeignKey("catalog.Service", on_delete=models.PROTECT, related_name="reviews")
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField()
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING, db_index=True)
    reviewed_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL,
                                    related_name="+")
    reviewed_by_admin = models.ForeignKey("users.AdminProfile", null=True, blank=True, on_delete=models.SET_NULL,
                                          related_name="+")
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "reviews"
        ordering = ("-created_at",)
        constraints = [
            models.CheckConstraint(condition=models.Q(rating__gte=1, rating__lte=5), name="review_rating_1_to_5"),
        ]

    def __str__(self):
        return f"{self.reference} - {self.rating} stars - {self.status}"

    def save(self, *args, **kwargs):
        if not self.reference:
            reference = new_review_reference()
            while Review.objects.filter(reference=reference).exists():
                reference = new_review_reference()
            self.reference = reference
        super().save(*args, **kwargs)
