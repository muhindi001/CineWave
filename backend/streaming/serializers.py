from rest_framework import serializers

from .models import VideoSource, WatchHistory


class VideoSourceSerializer(serializers.ModelSerializer):

    class Meta:
        model = VideoSource
        fields = [
            "id",
            "movie",
            "episode",
            "quality",
            "source_url",
            "provider",
            "is_active",
            "created_at",
        ]

        read_only_fields = ["id", "created_at"]

    def validate(self, attrs):
        movie = attrs.get(
            "movie",
            getattr(self.instance, "movie", None)
        )

        episode = attrs.get(
            "episode",
            getattr(self.instance, "episode", None)
        )

        if bool(movie) == bool(episode):
            raise serializers.ValidationError(
                "A video source must belong to exactly one movie or episode."
            )

        return attrs


class WatchHistorySerializer(serializers.ModelSerializer):

    class Meta:
        model = WatchHistory
        fields = [
            "id",
            "movie",
            "episode",
            "progress_seconds",
            "completed",
            "last_watched",
        ]

        read_only_fields = [
            "id",
            "last_watched",
        ]

    def validate(self, attrs):
        movie = attrs.get(
            "movie",
            getattr(self.instance, "movie", None)
        )

        episode = attrs.get(
            "episode",
            getattr(self.instance, "episode", None)
        )

        if bool(movie) == bool(episode):
            raise serializers.ValidationError(
                "Provide exactly one movie or episode."
            )

        return attrs