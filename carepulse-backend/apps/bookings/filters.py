import django_filters
from .models import ServiceRequest

class ServiceRequestFilter(django_filters.FilterSet):
    status = django_filters.CharFilter(field_name='status', lookup_expr='iexact')
    serviceRequired = django_filters.CharFilter(field_name='serviceRequired', lookup_expr='icontains')
    phone = django_filters.CharFilter(field_name='phone', lookup_expr='icontains')

    class Meta:
        model = ServiceRequest
        fields = ['status', 'serviceRequired', 'phone']