"""Read-only review queries."""
from django.db.models import Avg, Count, Q

from .models import Review


def all_reviews():
    return Review.objects.select_related("user", "service")


def approved_reviews():
    return all_reviews().filter(status=Review.Status.APPROVED)


def review_stats():
    """Counts over every review (all statuses), for the admin dashboard cards."""
    data = Review.objects.aggregate(
        total=Count("id"), average=Avg("rating"),
        five=Count("id", filter=Q(rating=5)), low=Count("id", filter=Q(rating__lte=2)),
        pending=Count("id", filter=Q(status=Review.Status.PENDING)),
    )
    return {"total_reviews": data["total"], "average_rating": round(data["average"] or 0, 1),
            "five_stars": data["five"], "low_ratings": data["low"], "pending": data["pending"]}
