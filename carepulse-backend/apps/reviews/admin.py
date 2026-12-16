"""Django admin for reviews."""
from django.contrib import admin

from .models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("reference", "user", "service", "rating", "status", "created_at")
    list_filter = ("status", "rating", "service")
    search_fields = ("reference", "user__full_name", "user__email", "comment")
    list_select_related = ("user", "service")
    readonly_fields = ("reference", "user", "service", "rating", "comment", "reviewed_by", "reviewed_at",
                       "created_at", "updated_at")
    fields = ("reference", "status", "user", "service", "rating", "comment", "reviewed_by", "reviewed_at",
              "created_at", "updated_at")
