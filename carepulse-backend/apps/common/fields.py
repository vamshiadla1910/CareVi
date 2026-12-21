"""Serializer fields shared by several modules."""
from rest_framework import serializers

from .validators import clean_person_name, normalize_indian_mobile


class PhoneField(serializers.CharField):
    """An Indian mobile number, stored as +91XXXXXXXXXX."""

    def to_internal_value(self, data):
        return normalize_indian_mobile(super().to_internal_value(data))


class PersonNameField(serializers.CharField):
    """A person's name in any script; extra spaces are removed."""

    def __init__(self, **kwargs):
        kwargs.setdefault("min_length", 3)
        kwargs.setdefault("max_length", 120)
        super().__init__(**kwargs)

    def to_internal_value(self, data):
        return clean_person_name(super().to_internal_value(data))
