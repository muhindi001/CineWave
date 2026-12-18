from django.shortcuts import get_object_or_404
from django.core.files.storage import default_storage

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from movies.models import Movie
from series.models import Episode
from .models import SubtitleTrack, VideoSource
from .advanced_serializers import SubtitleTrackSerializer


class PlaybackMetadataView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, content_type, content_id):
        if content_type == "movie":
            content = get_object_or_404(Movie, pk=content_id)

            access = VideoSource.objects.filter(
                movie=content,
                is_active=True
            ).exists()

            subtitle_tracks = SubtitleTrack.objects.filter(
                movie=content
            )

        elif content_type == "episode":
            content = get_object_or_404(
                Episode,
                pk=content_id,
                is_published=True
            )

            access = VideoSource.objects.filter(
                episode=content,
                is_active=True
            ).exists()

            subtitle_tracks = SubtitleTrack.objects.filter(
                episode=content
            )

        else:
            return Response(
                {"error": "Invalid content type."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not access:
            return Response(
                {"error": "Streaming is not available."},
                status=status.HTTP_403_FORBIDDEN
            )

        playlist = getattr(
            content,
            "hls_master_playlist",
            None
        )

        if not playlist:
            return Response(
                {"error": "HLS video has not been generated yet."},
                status=status.HTTP_404_NOT_FOUND
            )

        if not default_storage.exists(playlist):
            return Response(
                {"error": "HLS playlist file was not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        playlist_url = default_storage.url(playlist)

        if playlist_url.startswith("/"):
            playlist_url = request.build_absolute_uri(playlist_url)

        subtitles = SubtitleTrackSerializer(
            subtitle_tracks,
            many=True,
            context={"request": request}
        ).data

        return Response({
            "content_type": content_type,
            "content_id": content.id,
            "title": content.title,
            "hls_url": playlist_url,
            "intro_start": content.intro_start,
            "intro_end": content.intro_end,
            "subtitles": subtitles,
        })