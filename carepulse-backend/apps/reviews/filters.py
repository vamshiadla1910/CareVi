"""Search and filters for the admin review list, e.g. /api/v1/reviews/?search=ravi&rating=5&status=PENDING"""
import django_filters
from django.db.models import Q

from .models import Review


class ReviewFilter(django_filters.FilterSet):
    search = django_filters.CharFilter(method="filter_search")
    rating = django_filters.NumberFilter(field_name="rating")
    status = django_filters.ChoiceFilter(choices=Review.Status.choices)
    service = django_filters.UUIDFilter(field_name="service_id")

    class Meta:
        model = Review
        fields = ("search", "rating", "status", "service")

    def filter_search(self, queryset, name, value):
        value = value.strip()
        if not value:
            return queryset
        return queryset.filter(Q(user__full_name__icontains=value) | Q(user__email__icontains=value)
                               | Q(service__name__icontains=value) | Q(comment__icontains=value)
                               | Q(reference__icontains=value))
