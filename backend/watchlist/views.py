
from django.db.models import Q

from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError

from .models import Watchlist
from .serializers import WatchlistSerializer


class WatchlistViewSet(viewsets.ModelViewSet):

    serializer_class = WatchlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """
        Users can only access their own watchlist.
        """

        queryset = Watchlist.objects.filter(
            user=self.request.user
        ).select_related(
            "movie",
            "series"
        )

        movie_id = self.request.query_params.get("movie")
        series_id = self.request.query_params.get("series")

        if movie_id:
            queryset = queryset.filter(movie_id=movie_id)

        if series_id:
            queryset = queryset.filter(series_id=series_id)

        ordering = self.request.query_params.get(
            "ordering", "-created_at"
        )

        allowed_ordering = [
            "created_at",
            "-created_at",
        ]

        if ordering in allowed_ordering:
            queryset = queryset.order_by(ordering)

        return queryset

    def perform_create(self, serializer):

        movie = serializer.validated_data.get("movie")
        series = serializer.validated_data.get("series")

        # Exactly one content type must be selected.
        if bool(movie) == bool(series):
            raise ValidationError(
                "Select exactly one movie or series."
            )

        # Prevent duplicate watchlist entries.
        duplicate = Watchlist.objects.filter(
            user=self.request.user
        ).filter(
            Q(movie=movie) | Q(series=series)
        ).exists()

        if duplicate:
            raise ValidationError(
                "This title is already in your watchlist."
            )

        serializer.save(user=self.request.user)

    def create(self, request, *args, **kwargs):

        serializer = self.get_serializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        self.perform_create(serializer)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )
