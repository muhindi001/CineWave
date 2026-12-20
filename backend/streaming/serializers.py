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
    content_type = serializers.SerializerMethodField()
    content_title = serializers.SerializerMethodField()
    poster = serializers.SerializerMethodField()
    position = serializers.IntegerField(
        source="progress_seconds",
        read_only=True,
    )
    duration = serializers.SerializerMethodField()

    class Meta:
        model = WatchHistory
        fields = [
            "id",
            "content_type",
            "content_title",
            "poster",
            "movie",
            "episode",
            "position",
            "duration",
            "progress_seconds",
            "completed",
            "last_watched",
        ]

        read_only_fields = [
            "id",
            "last_watched",
        ]

    def get_content_type(self, obj):
        return "movie" if obj.movie_id else "episode"

    def get_content_title(self, obj):
        content = obj.movie or obj.episode
        return content.title

    def get_poster(self, obj):
        content = obj.movie or obj.episode
        image = content.poster if obj.movie_id else content.thumbnail
        if not image:
            return None

        url = image.url
        request = self.context.get("request")
        if request and url.startswith("/"):
            return request.build_absolute_uri(url)
        return url

    def get_duration(self, obj):
        content = obj.movie or obj.episode
        return content.duration * 60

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