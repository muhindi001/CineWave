from django.shortcuts import get_object_or_404
from django.db import transaction
from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError
from movies.models import Movie
from series.models import CatalogEpisode
from .models import VideoSource, WatchHistory
from .serializers import (
    VideoSourceSerializer,
    WatchHistorySerializer,
)
from .permissions import IsAuthenticatedStreamingAdminOrReadOnly


class VideoSourceViewSet(viewsets.ModelViewSet):

    serializer_class = VideoSourceSerializer

    permission_classes = [
        IsAuthenticatedStreamingAdminOrReadOnly
    ]

    def get_queryset(self):
        queryset = VideoSource.objects.select_related(
            "movie",
            "episode",
            "episode__season",
            "episode__season__series",
        )

        if not (
            self.request.user.is_staff
            or self.request.user.is_superuser
            or getattr(self.request.user, "role", None) == "admin"
        ):
            queryset = queryset.filter(is_active=True)

        movie_id = self.request.query_params.get("movie")
        episode_id = self.request.query_params.get("episode")

        if movie_id:
            queryset = queryset.filter(movie_id=movie_id)

        if episode_id:
            queryset = queryset.filter(episode_id=episode_id)

        return queryset.order_by("quality")


class PlaybackView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        movie_id = request.query_params.get("movie")
        episode_id = request.query_params.get("episode")

        if bool(movie_id) == bool(episode_id):
            raise ValidationError(
                "Provide exactly one movie or episode ID."
            )

        if movie_id:
            movie = get_object_or_404(
                Movie,
                pk=movie_id,
                status="published",
            )

            sources = VideoSource.objects.filter(
                movie=movie,
                is_active=True,
            )

            content = {
                "content_type": "movie",
                "content_id": movie.id,
                "title": movie.title,
            }

        else:
            episode = get_object_or_404(
                CatalogEpisode.objects.select_related(
                    "season",
                    "season__series",
                ),
                pk=episode_id,
                season__series__status="published",
            )

            sources = VideoSource.objects.filter(
                episode=episode,
                is_active=True,
            )

            content = {
                "content_type": "episode",
                "content_id": episode.id,
                "title": episode.title,
                "series": episode.season.series.title,
                "season_number": episode.season.season_number,
                "episode_number": episode.episode_number,
            }

        source_data = VideoSourceSerializer(
            sources.order_by("quality"),
            many=True,
        ).data

        if not source_data:
            return Response(
                {
                    "message": "No active video sources are available."
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response({
            "content": content,
            "sources": source_data,
        })


class WatchHistoryViewSet(viewsets.ModelViewSet):

    serializer_class = WatchHistorySerializer
    permission_classes = [IsAuthenticated]

    http_method_names = [
        "get",
        "post",
        "patch",
        "delete",
        "head",
        "options",
    ]

    def get_queryset(self):
        return WatchHistory.objects.filter(
            user=self.request.user
        ).select_related(
            "movie",
            "episode",
            "episode__season",
            "episode__season__series",
        ).order_by("-last_watched")

    def create(self, request, *args, **kwargs):

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        movie = serializer.validated_data.get("movie")
        episode = serializer.validated_data.get("episode")

        defaults = {
            "progress_seconds": serializer.validated_data.get(
                "progress_seconds", 0
            ),
            "completed": serializer.validated_data.get(
                "completed", False
            ),
        }

        with transaction.atomic():
            history, created = WatchHistory.objects.update_or_create(
                user=request.user,
                movie=movie,
                episode=episode,
                defaults=defaults,
            )

        result = self.get_serializer(history)

        return Response(
            result.data,
            status=(
                status.HTTP_201_CREATED
                if created
                else status.HTTP_200_OK
            ),
        )


class ContinueWatchingView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        history = WatchHistory.objects.filter(
            user=request.user,
            completed=False,
            progress_seconds__gt=0,
        ).select_related(
            "movie",
            "episode",
        )

        serializer = WatchHistorySerializer(
            history,
            many=True,
            context={"request": request},
        )
        return Response(serializer.data)