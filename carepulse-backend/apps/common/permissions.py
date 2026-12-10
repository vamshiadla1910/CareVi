"""Role permissions used across apps."""
from rest_framework.permissions import BasePermission

from .constants import Role


class _HasRole(BasePermission):
    role = None

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.role == self.role)


class IsPatient(_HasRole):
    role = Role.PATIENT


class IsNurse(_HasRole):
    role = Role.NURSE


class IsAdmin(_HasRole):
    role = Role.ADMIN


class IsOwner(BasePermission):
    """Object-level: obj.user (or obj itself) must be the requesting user."""

    def has_object_permission(self, request, view, obj):
        owner = getattr(obj, "user", obj)
        return owner == request.user
