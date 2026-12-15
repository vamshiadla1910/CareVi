from rest_framework.permissions import BasePermission

class IsPatient(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated

    def has_object_permission(self, request, view, obj):
        if getattr(request.user, 'role', '') == 'admin':
            return True
        return obj.patient == request.user