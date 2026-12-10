from django.contrib import admin

from .models import PatientProfile


@admin.register(PatientProfile)
class PatientProfileAdmin(admin.ModelAdmin):
    list_display = ["user", "gender", "date_of_birth", "created_at"]
    search_fields = ["user__full_name", "user__email", "user__phone"]
    raw_id_fields = ["user"]
