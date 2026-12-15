from django.contrib import admin
from .models import ServiceRequest

@admin.register(ServiceRequest)
class ServiceRequestAdmin(admin.ModelAdmin):
    list_display = ('id', 'patientName', 'phone', 'serviceRequired', 'status', 'createdAt')
    list_filter = ('status', 'serviceRequired', 'createdAt')
    search_fields = ('patientName', 'phone', 'serviceRequired')
    readonly_fields = ('createdAt', 'updatedAt')
    list_editable = ('status',)