"""Search and filters for the admin booking list, e.g.
/api/v1/bookings/?search=ravi&status=PENDING&service=<service id>&appointment_date=2026-12-20
"""
import django_filters
from django.db.models import Q

from .models import Booking


class BookingFilter(django_filters.FilterSet):
    search = django_filters.CharFilter(method="filter_search")
    status = django_filters.ChoiceFilter(choices=Booking.Status.choices)
    service = django_filters.UUIDFilter(field_name="service_id")
    appointment_date = django_filters.DateFilter(field_name="appointment_date")
    date_from = django_filters.DateFilter(field_name="appointment_date", lookup_expr="gte")
    date_to = django_filters.DateFilter(field_name="appointment_date", lookup_expr="lte")

    class Meta:
        model = Booking
        fields = ("search", "status", "service", "appointment_date", "date_from", "date_to")

    def filter_search(self, queryset, name, value):
        """Patient name, account email, phone or booking reference contains the text (case does not matter)."""
        value = value.strip()
        if not value:
            return queryset
        return queryset.filter(
            Q(patient_name__icontains=value)
            | Q(user__full_name__icontains=value)
            | Q(user__email__icontains=value)
            | Q(phone_number__icontains=value)
            | Q(booking_reference__icontains=value)
        )
