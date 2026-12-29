from rest_framework.permissions import BasePermission


class IsReplacementPatient(BasePermission):
    def has_object_permission(self, request, view, obj):
        return obj.patient_id == request.user.id
