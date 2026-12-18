
from rest_framework import serializers
from .models import TVSeries, Season, Episode


class EpisodeSerializer(serializers.ModelSerializer):

    class Meta:
        model = Episode
        fields = [
            "id",
            "season",
            "episode_number",
            "title",
            "description",
            "thumbnail",
            "video_url",
            "duration",
            "release_date",
            "is_published",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
        ]


class SeasonSerializer(serializers.ModelSerializer):

    episodes = serializers.SerializerMethodField()

    episode_count = serializers.SerializerMethodField()

    class Meta:
        model = Season
        fields = [
            "id",
            "series",
            "season_number",
            "title",
            "description",
            "poster",
            "release_date",
            "is_active",
            "episode_count",
            "episodes",
        ]

    def get_episodes(self, obj):
        episodes = obj.episodes.filter(
            is_published=True
        )

        return EpisodeSerializer(
            episodes,
            many=True,
            context=self.context
        ).data

    def get_episode_count(self, obj):
        return obj.episodes.filter(
            is_published=True
        ).count()


class SeasonListSerializer(serializers.ModelSerializer):

    episode_count = serializers.SerializerMethodField()

    class Meta:
        model = Season
        fields = [
            "id",
            "series",
            "season_number",
            "title",
            "description",
            "poster",
            "release_date",
            "episode_count",
        ]

    def get_episode_count(self, obj):
        return obj.episodes.filter(
            is_published=True
        ).count()

class SeriesDetailSerializer(serializers.ModelSerializer):

    seasons = serializers.SerializerMethodField()

    season_count = serializers.SerializerMethodField()

    class Meta:
        model = TVSeries
        fields = [
            "id",
            "title",
            "description",
            "poster",
            "backdrop",
            "rating",
            "first_air_date",
            "season_count",
            "seasons",
        ]

    def get_seasons(self, obj):
        seasons = obj.seasons.filter(
            is_active=True
        )

        return SeasonListSerializer(
            seasons,
            many=True,
            context=self.context
        ).data

    def get_season_count(self, obj):
        return obj.seasons.filter(
            is_active=True
        ).count()
