from rest_framework import generics, viewsets

from movies.permissions import IsMovieAdminOrReadOnly, is_movie_admin
from movies.services.tmdb import save_with_tmdb_poster

from .catalog_serializers import EpisodeSerializer, SeasonSerializer, SeriesSerializer
from .models import CatalogEpisode, CatalogSeason, Series


class SeriesViewSet(viewsets.ModelViewSet):
    serializer_class = SeriesSerializer
    permission_classes = [IsMovieAdminOrReadOnly]
    search_fields = ["title", "description"]
    ordering_fields = ["title", "release_year", "created_at"]
    ordering = ["-created_at"]

    def get_queryset(self):
        queryset = Series.objects.all()
        if not is_movie_admin(self.request.user):
            queryset = queryset.filter(status="published")
        return queryset.prefetch_related("categories", "genres", "seasons")

    def perform_create(self, serializer):
        save_with_tmdb_poster(serializer, "tv")

    def perform_update(self, serializer):
        save_with_tmdb_poster(serializer, "tv")


class SeasonViewSet(viewsets.ModelViewSet):
    serializer_class = SeasonSerializer
    permission_classes = [IsMovieAdminOrReadOnly]
    ordering_fields = ["season_number", "release_date"]
    ordering = ["season_number"]

    def get_queryset(self):
        queryset = CatalogSeason.objects.select_related("series").prefetch_related(
            "episodes"
        )
        series_id = self.request.query_params.get("series")
        if series_id:
            queryset = queryset.filter(series_id=series_id)
        if not is_movie_admin(self.request.user):
            queryset = queryset.filter(series__status="published")
        return queryset


class EpisodeViewSet(viewsets.ModelViewSet):
    serializer_class = EpisodeSerializer
    permission_classes = [IsMovieAdminOrReadOnly]
    search_fields = ["title", "description"]
    ordering_fields = ["episode_number", "release_date", "duration"]
    ordering = ["episode_number"]

    def get_queryset(self):
        queryset = CatalogEpisode.objects.select_related(
            "season",
            "season__series",
        )
        season_id = self.request.query_params.get("season")
        series_id = self.request.query_params.get("series")
        if season_id:
            queryset = queryset.filter(season_id=season_id)
        if series_id:
            queryset = queryset.filter(season__series_id=series_id)
        if not is_movie_admin(self.request.user):
            queryset = queryset.filter(season__series__status="published")
        return queryset


class SeriesSeasonListView(generics.ListAPIView):
    serializer_class = SeasonSerializer
    permission_classes = [IsMovieAdminOrReadOnly]

    def get_queryset(self):
        queryset = CatalogSeason.objects.filter(
            series_id=self.kwargs["series_id"]
        ).prefetch_related("episodes")
        if not is_movie_admin(self.request.user):
            queryset = queryset.filter(series__status="published")
        return queryset.order_by("season_number")


class SeasonEpisodeListView(generics.ListAPIView):
    serializer_class = EpisodeSerializer
    permission_classes = [IsMovieAdminOrReadOnly]

    def get_queryset(self):
        queryset = CatalogEpisode.objects.filter(
            season_id=self.kwargs["season_id"]
        ).select_related("season", "season__series")
        if not is_movie_admin(self.request.user):
            queryset = queryset.filter(season__series__status="published")
        return queryset.order_by("episode_number")
