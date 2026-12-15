import re
from rest_framework import serializers
from .models import ServiceRequest

EMOJI_REGEX = re.compile(
    r'[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200D]',
    flags=re.UNICODE
)

class ServiceRequestSerializer(serializers.ModelSerializer):
    id = serializers.ReadOnlyField()
    status = serializers.ReadOnlyField()
    createdAt = serializers.ReadOnlyField()

    class Meta:
        model = ServiceRequest
        fields = [
            'id', 'patientName', 'phone', 'address',
            'lat', 'lng', 'locationUrl',
            'serviceRequired', 'purpose', 'description',
            'treatmentTime', 'preferredDate',
            'status', 'createdAt'
        ]

    def validate_phone(self, value):
        value = value.replace('+91', '').replace(' ', '').strip()
        if len(value) != 10 or value[0] not in '6789' or not value.isdigit():
            raise serializers.ValidationError("Enter valid 10-digit Indian mobile number")
        return value

    def validate_description(self, value):
        clean = EMOJI_REGEX.sub('', value).strip()
        if len(clean) < 10:
            raise serializers.ValidationError("Please provide at least 10 characters describing patient needs")
        return clean

    def validate_purpose(self, value):
        return EMOJI_REGEX.sub('', value).strip()

    def validate(self, data):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            exists = ServiceRequest.objects.filter(
                patient=request.user,
                phone=data.get('phone'),
                serviceRequired=data.get('serviceRequired'),
                status='PENDING'
            ).exists()
            if exists:
                raise serializers.ValidationError(
                    "Duplicate request: You already have a PENDING request for this service."
                )
        return data

    def create(self, validated_data):
        request = self.context.get('request')
        validated_data['patient'] = request.user
        if validated_data.get('lat') and validated_data.get('lng') and not validated_data.get('locationUrl'):
            validated_data['locationUrl'] = f"https://www.google.com/maps?q={validated_data['lat']},{validated_data['lng']}"
        return super().create(validated_data)