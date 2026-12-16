"""Reviews API.

POST  /api/v1/reviews/                 signed-in patient   submit a review (waits for the admin)
GET   /api/v1/reviews/                 admin               all reviews (search, filters, pages of 20)
GET   /api/v1/reviews/stats/           admin               counts for the dashboard cards
PATCH /api/v1/reviews/<id>/            admin               {"status": "APPROVED" | "HIDDEN" | "PENDING"}
GET   /api/v1/reviews/public/          anyone              approved reviews for the website
"""
from django.http import Http404
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.permissions import IsAdmin, IsPatient

from .filters import ReviewFilter
from .models import Review
from .selectors import all_reviews, approved_reviews, review_stats
from .serializers import PublicReviewSerializer, ReviewCreateSerializer, ReviewSerializer, ReviewStatusSerializer
from .services import create_review, set_review_status
from .throttles import ReviewThrottle

PUBLIC_LIMIT = 50  # newest approved reviews shown on the website


class ReviewListCreateView(generics.ListAPIView):
    """GET = admin list. POST = a signed-in patient submits a review."""

    serializer_class = ReviewSerializer
    filterset_class = ReviewFilter

    def get_permissions(self):
        role = IsPatient if self.request.method == "POST" else IsAdmin
        return [IsAuthenticated(), role()]

    def get_throttles(self):
        return [ReviewThrottle()] if self.request.method == "POST" else []

    def get_queryset(self):
        return all_reviews()

    def post(self, request):
        s = ReviewCreateSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        review = create_review(user=request.user, data=s.validated_data, request=request)
        return Response({"success": True,
                         "message": "Thank you! Your review was submitted and will appear after our team checks it.",
                         "review": ReviewSerializer(review).data}, status=status.HTTP_201_CREATED)


class ReviewStatsView(APIView):
    permission_classes = (IsAuthenticated, IsAdmin)

    def get(self, request):
        return Response({"success": True, **review_stats()})


class ReviewStatusView(APIView):
    permission_classes = (IsAuthenticated, IsAdmin)

    def patch(self, request, pk):
        review = all_reviews().filter(pk=pk).first()
        if review is None:
            raise Http404
        s = ReviewStatusSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        review = set_review_status(review=review, status=s.validated_data["status"], admin=request.user,
                                   request=request)
        return Response({"success": True, "message": f"Review {review.reference} is now {review.get_status_display()}.",
                         "review": ReviewSerializer(review).data})


class PublicReviewListView(APIView):
    """Anyone (signed in or not) can read approved reviews."""

    authentication_classes = ()
    permission_classes = (AllowAny,)

    def get(self, request):
        reviews = approved_reviews()[:PUBLIC_LIMIT]
        return Response({"success": True, "reviews": PublicReviewSerializer(reviews, many=True).data})
