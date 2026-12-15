from .models import ServiceRequest

def create_service_request(user, validated_data):
    """View ki emi teliyakunda, booking create chese logic ikkada."""
    validated_data['patient'] = user
    if validated_data.get('lat') and validated_data.get('lng') and not validated_data.get('locationUrl'):
        validated_data['locationUrl'] = f"https://www.google.com/maps?q={validated_data['lat']},{validated_data['lng']}"
    return ServiceRequest.objects.create(**validated_data)

def has_pending_duplicate(user, phone, service_required):
    return ServiceRequest.objects.filter(
        patient=user,
        phone=phone,
        serviceRequired=service_required,
        status='PENDING'
    ).exists()