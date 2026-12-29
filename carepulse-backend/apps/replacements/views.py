"""Views for patient replacement requests and admin decisions."""
from django.http import Http404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.permissions import IsAdmin, IsPatient
from apps.nurses.models import account_name

from .models import NurseReplacementRequest
from .permissions import IsReplacementPatient
from .selectors import all_replacements, replacements_for_user
from .serializers import (
    ReplacementApproveSerializer,
    ReplacementCreateSerializer,
    ReplacementRejectSerializer,
    ReplacementRequestSerializer,
)
from .services import (
    approve_replacement,
    create_replacement_request,
    delete_replacement_by_patient,
    reject_replacement,
)


class PatientReplacementCreateView(APIView):
    permission_classes = (IsAuthenticated, IsPatient)

    def post(self, request):
        serializer = ReplacementCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        replacement = create_replacement_request(
            user=request.user, data=serializer.validated_data, request=request
        )
        return Response({
            "success": True,
            "message": f"Replacement request {replacement.reference} submitted successfully.",
            "replacement": ReplacementRequestSerializer(replacement).data,
        }, status=status.HTTP_201_CREATED)


class MyReplacementListView(generics.ListAPIView):
    permission_classes = (IsAuthenticated, IsPatient)
    serializer_class = ReplacementRequestSerializer

    def get_queryset(self):
        return replacements_for_user(self.request.user)


class PatientReplacementDeleteView(APIView):
    permission_classes = (IsAuthenticated, IsPatient, IsReplacementPatient)

    def delete(self, request, pk):
        replacement = NurseReplacementRequest.objects.filter(pk=pk).first()
        if replacement is None:
            raise Http404
        self.check_object_permissions(request, replacement)
        delete_replacement_by_patient(replacement=replacement, user=request.user, request=request)
        return Response({"success": True, "message": "Replacement request deleted."})


class AdminReplacementListView(generics.ListAPIView):
    permission_classes = (IsAuthenticated, IsAdmin)
    serializer_class = ReplacementRequestSerializer

    def get_queryset(self):
        return all_replacements(
            status=self.request.query_params.get("status"),
            search=self.request.query_params.get("search"),
        )


class AdminReplacementApproveView(APIView):
    permission_classes = (IsAuthenticated, IsAdmin)

    def patch(self, request, pk):
        replacement = all_replacements().filter(pk=pk).first()
        if replacement is None:
            raise Http404
        serializer = ReplacementApproveSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        replacement = approve_replacement(
            replacement=replacement,
            new_nurse_identifier=serializer.validated_data["new_nurse_id"],
            admin=request.user,
            admin_note=serializer.validated_data.get("admin_note", ""),
            request=request,
        )
        replacement = all_replacements().get(pk=replacement.pk)
        return Response({
            "success": True,
            "message": f"Replacement {replacement.reference} approved and assigned to "
                       f"{account_name(replacement.new_nurse)}.",
            "replacement": ReplacementRequestSerializer(replacement).data,
        })


class AdminReplacementRejectView(APIView):
    permission_classes = (IsAuthenticated, IsAdmin)

    def patch(self, request, pk):
        replacement = all_replacements().filter(pk=pk).first()
        if replacement is None:
            raise Http404
        serializer = ReplacementRejectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        replacement = reject_replacement(
            replacement=replacement,
            admin=request.user,
            admin_note=serializer.validated_data.get("admin_note", ""),
            request=request,
        )
        replacement = all_replacements().get(pk=replacement.pk)
        return Response({
            "success": True,
            "message": f"Replacement {replacement.reference} rejected.",
            "replacement": ReplacementRequestSerializer(replacement).data,
        })
