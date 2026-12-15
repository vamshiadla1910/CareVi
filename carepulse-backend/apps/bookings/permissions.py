"""Booking permissions. The role checks (IsPatient, IsAdmin) are shared ones from apps.common.permissions."""
from rest_framework.permissions import BasePermission

from apps.common.constants import Role


class IsBookingOwnerOrAdmin(BasePermission):
    """Object level: the patient who made the booking, or an admin."""

    def has_object_permission(self, request, view, obj):
        return request.user.role == Role.ADMIN or obj.user_id == request.user.id
