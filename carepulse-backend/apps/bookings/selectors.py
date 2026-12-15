from .models import ServiceRequest

def get_service_requests_for_user(user):
    if getattr(user, 'role', '') == 'admin':
        return ServiceRequest.objects.all()
    return ServiceRequest.objects.filter(patient=user)

def get_service_request_by_id(user, pk):
    qs = get_service_requests_for_user(user)
    return qs.filter(pk=pk).first()