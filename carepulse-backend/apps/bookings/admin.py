"""Django admin (http://127.0.0.1:8000/admin/) for bookings: read the details, add notes, change status."""
from django.contrib import admin

from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("booking_reference", "patient_name", "service", "appointment_date", "preferred_time",
                    "status", "created_at")
    list_filter = ("status", "service", "appointment_date")
    search_fields = ("booking_reference", "patient_name", "user__full_name", "user__email", "phone_number")
    date_hierarchy = "appointment_date"
    list_select_related = ("user", "service")
    autocomplete_fields = ("user",)
    readonly_fields = ("booking_reference", "created_at", "updated_at")
    fieldsets = (
        ("Booking", {"fields": ("booking_reference", "status", "admin_notes", "created_at", "updated_at")}),
        ("Patient", {"fields": ("user", "patient_name", "phone_number", "address", "city", "latitude", "longitude")}),
        ("Appointment", {"fields": ("service", "purpose", "appointment_date", "preferred_time",
                                    "care_requirements", "additional_notes")}),
    )
