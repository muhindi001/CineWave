
from django.db.models import Avg, Count, Q

from rest_framework import viewsets, filters, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView
from .pagination import ReviewPagination
from movies.models import Movie
from series.models import Series

from .models import Review
from .serializers import ReviewSerializer
from .permissions import IsReviewOwnerOrReadOnly
from .pagination import ReviewPagination


class ReviewViewSet(viewsets.ModelViewSet):

    serializer_class = ReviewSerializer
    pagination_class = ReviewPagination

    filter_backends = [filters.OrderingFilter]

    ordering_fields = [
        "created_at",
        "updated_at",
        "rating",
    ]

    ordering = ["-created_at"]

    def get_permissions(self):

        if self.action in ["list", "retrieve"]:
            return [AllowAny()]

        return [
            IsAuthenticated(),
            IsReviewOwnerOrReadOnly()
        ]

    def get_queryset(self):

        queryset = Review.objects.filter(
            Q(status=Review.Status.APPROVED)
            | Q(user=self.request.user)
        ).select_related(
            "user",
            "movie",
            "series"
        )

        movie_id = self.request.query_params.get("movie")
        series_id = self.request.query_params.get("series")

        if movie_id:
            queryset = queryset.filter(movie_id=movie_id)

        if series_id:
            queryset = queryset.filter(series_id=series_id)

        rating = self.request.query_params.get("rating")

        if rating:
            queryset = queryset.filter(rating=rating)

        return queryset

    def perform_create(self, serializer):

        movie = serializer.validated_data.get("movie")
        series = serializer.validated_data.get("series")

        if bool(movie) == bool(series):
            raise ValidationError(
                "Select exactly one movie or series."
            )

        # Check content availability.
        if movie and movie.status != "published":
            raise ValidationError(
                "This movie is not available for review."
            )

        if series and series.status != "published":
            raise ValidationError(
                "This series is not available for review."
            )

        # Prevent duplicate reviews.
        duplicate = Review.objects.filter(
            user=self.request.user
        ).filter(
            Q(movie=movie) if movie else Q(series=series)
        ).exists()

        if duplicate:
            raise ValidationError(
                "You have already reviewed this title."
            )

        serializer.save(user=self.request.user)

    def perform_update(self, serializer):

        # Editing an existing review requires re-moderation.
        serializer.save(
            status=Review.Status.PENDING
        )
        
class ReviewViewSet(viewsets.ModelViewSet):

    serializer_class = ReviewSerializer
    pagination_class = ReviewPagination


class TopRatedContentView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        try:
            min_reviews = int(
                request.query_params.get("min_reviews", 3)
            )
        except (TypeError, ValueError):
            min_reviews = 3

        min_reviews = max(1, min(min_reviews, 100))

        movies = (
            Movie.objects.filter(
                status="published",
                reviews__status=Review.Status.APPROVED
            )
            .annotate(
                average_rating=Avg("reviews__rating"),
                total_reviews=Count("reviews")
            )
            .filter(total_reviews__gte=min_reviews)
            .order_by(
                "-average_rating",
                "-total_reviews"
            )[:10]
        )

        series = (
            Series.objects.filter(
                status="published",
                reviews__status=Review.Status.APPROVED
            )
            .annotate(
                average_rating=Avg("reviews__rating"),
                total_reviews=Count("reviews")
            )
            .filter(total_reviews__gte=min_reviews)
            .order_by(
                "-average_rating",
                "-total_reviews"
            )[:10]
        )

        def serialize_content(items, content_type):

            return [
                {
                    "id": item.id,
                    "title": item.title,
                    "type": content_type,
                    "average_rating": round(
                        item.average_rating, 2
                    ),
                    "total_reviews": item.total_reviews,
                }
                for item in items
            ]

        return Response({
            "movies": serialize_content(
                movies,
                "movie"
            ),
            "series": serialize_content(
                series,
                "series"
            )
        })
