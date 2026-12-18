from datetime import timedelta

from django.db.models import Q, Count
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.generics import ListAPIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny

from movies.models import Movie
from series.models import Series
from streaming.models import WatchHistory

from .filters import MovieFilter, SeriesFilter
from .serializers import (
    DiscoveryMovieSerializer,
    DiscoverySeriesSerializer,
)


def visible_movies():
    return Movie.objects.filter(
        status="published"
    ).distinct()


def visible_series():
    return Series.objects.filter(
        status="published"
    ).distinct()


class MovieDiscoveryView(ListAPIView):

    serializer_class = DiscoveryMovieSerializer
    permission_classes = [AllowAny]
    filterset_class = MovieFilter
    search_fields = [
        "title",
        "description",
        "language",
        "country",
        "credits__person__name",
    ]
    ordering_fields = [
        "title",
        "release_year",
        "rating",
        "created_at",
    ]
    ordering = ["-created_at"]

    def get_queryset(self):
        return visible_movies().prefetch_related(
            "genres",
            "categories",
            "credits__person",
        )


class SeriesDiscoveryView(ListAPIView):

    serializer_class = DiscoverySeriesSerializer
    permission_classes = [AllowAny]
    filterset_class = SeriesFilter
    search_fields = [
        "title",
        "description",
    ]
    ordering_fields = [
        "title",
        "release_year",
        "created_at",
    ]
    ordering = ["-created_at"]

    def get_queryset(self):
        return visible_series().prefetch_related(
            "genres",
            "categories",
            "seasons",
        )


class GlobalSearchView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        query = request.query_params.get("q", "").strip()

        if not query:
            return Response({
                "query": "",
                "movies": [],
                "series": [],
                "message": "Enter a search term.",
            })

        movies = visible_movies().filter(
            Q(title__icontains=query)
            | Q(description__icontains=query)
            | Q(language__icontains=query)
            | Q(country__icontains=query)
            | Q(credits__person__name__icontains=query)
        ).distinct().order_by("-created_at")[:20]

        series = visible_series().filter(
            Q(title__icontains=query)
            | Q(description__icontains=query)
        ).distinct().order_by("-created_at")[:20]

        return Response({
            "query": query,
            "movies": DiscoveryMovieSerializer(
                movies,
                many=True,
            ).data,
            "series": DiscoverySeriesSerializer(
                series,
                many=True,
            ).data,
        })


class FeaturedMoviesView(ListAPIView):

    serializer_class = DiscoveryMovieSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return visible_movies().filter(
            is_featured=True
        ).order_by("-created_at")


class TrendingMoviesView(ListAPIView):

    serializer_class = DiscoveryMovieSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        since = timezone.now() - timedelta(days=7)

        return visible_movies().annotate(
            recent_views=Count(
                "watchhistory",
                filter=Q(
                    watchhistory__last_watched__gte=since
                ),
                distinct=True,
            )
        ).filter(
            recent_views__gt=0
        ).order_by(
            "-recent_views",
            "-rating",
        )


class PopularMoviesView(ListAPIView):

    serializer_class = DiscoveryMovieSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return visible_movies().annotate(
            total_views=Count(
                "watchhistory",
                distinct=True,
            )
        ).filter(
            total_views__gt=0
        ).order_by(
            "-total_views",
            "-rating",
        )


class RecentMoviesView(ListAPIView):

    serializer_class = DiscoveryMovieSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return visible_movies().order_by("-created_at")


class RecentSeriesView(ListAPIView):

    serializer_class = DiscoverySeriesSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return visible_series().order_by("-created_at")
    
class FeaturedSeriesView(ListAPIView):

    serializer_class = DiscoverySeriesSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return visible_series().filter(
            is_featured=True
        ).order_by("-created_at")