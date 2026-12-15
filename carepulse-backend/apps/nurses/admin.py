"""Django admin registrations for the Nurses app."""
from django.contrib import admin

from .models import NurseProfile


@admin.register(NurseProfile)
class NurseProfileAdmin(admin.ModelAdmin):
    list_display = ["user", "specialization", "city", "experience", "created_at"]
    search_fields = ["user__full_name", "user__email", "user__phone", "city"]
    raw_id_fields = ["user", "created_by"]
