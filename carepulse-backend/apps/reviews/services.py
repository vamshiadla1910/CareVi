"""Review actions. Views call these; the rules live here."""
from django.utils import timezone

from apps.audit.services import log_action

from .models import Review


def create_review(*, user, data, request=None):
    """Save a new review from the signed-in patient. It waits for the admin (PENDING)."""
    review = Review.objects.create(user=user, service=data["service"], rating=data["rating"],
                                   comment=data["comment"])
    log_action(actor=user, action="review.created", target=review, request=request,
               metadata={"reference": review.reference, "rating": review.rating})
    return review


def set_review_status(*, review, status, admin, request=None):
    """Admin: approve (show on the website), hide, or move back to pending."""
    old = review.status
    {
        True: lambda: _save_review_status(review, status, admin, request, old),
        False: lambda: None,
    }[old != status]()
    return review


def _save_review_status(review, status, admin, request, old):
    review.status = status
    review.reviewed_by = None
    review.reviewed_by_admin = admin
    review.reviewed_at = timezone.now()
    review.save(update_fields=["status", "reviewed_by", "reviewed_by_admin", "reviewed_at", "updated_at"])
    log_action(actor=admin, action="review.status_changed", target=review, request=request,
               metadata={"reference": review.reference, "from": old, "to": status})
