"""Serializers for the Catalog app."""
import uuid

from rest_framework import serializers

from .models import Service


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ("id", "code", "name", "category", "short_description")


class ServiceField(serializers.RelatedField):
    """An active service from the catalogue, sent as its id or its exact name (the website sends the name)."""

    default_error_messages = {"does_not_exist": "Please choose a service from the list."}

    def get_queryset(self):
        return Service.objects.filter(is_active=True)

    def to_internal_value(self, value):
        text = str(value or "").strip()
        try:
            lookup = {"pk": uuid.UUID(text)}
        except ValueError:
            lookup = {"name__iexact": text}
        service = self.get_queryset().filter(**lookup).first()
        if service is None:
            self.fail("does_not_exist")
        return service

    def to_representation(self, service):
        return str(service.pk)
