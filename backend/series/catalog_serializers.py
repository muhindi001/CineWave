from django.db import transaction
from rest_framework import serializers

from categories.models import Category, Genre
from categories.serializers import CategorySerializer

from .models import CatalogEpisode, CatalogSeason, Series


class SeriesSerializer(serializers.ModelSerializer):
    number_of_seasons = serializers.IntegerField(
        min_value=0,
        required=False,
    )
    categories = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Category.objects.all(),
        required=False,
    )
    category_details = CategorySerializer(
        source="categories",
        many=True,
        read_only=True,
    )
    genres = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Genre.objects.all(),
        required=False,
    )
    season_count = serializers.IntegerField(
        source="seasons.count",
        read_only=True,
    )

    class Meta:
        model = Series
        fields = [
            "id",
            "title",
            "slug",
            "tmdb_id",
            "description",
            "release_year",
            "rating",
            "poster",
            "backdrop",
            "categories",
            "category_details",
            "genres",
            "status",
            "production_status",
            "home_placement",
            "number_of_seasons",
            "season_count",
            "created_at",
        ]
        read_only_fields = ["id", "slug", "created_at"]

    def validate_title(self, value):
        return value.strip()

    @transaction.atomic
    def create(self, validated_data):
        number_of_seasons = validated_data.pop("number_of_seasons", 0)
        series = super().create(validated_data)
        self._sync_seasons(series, number_of_seasons)
        return series

    @transaction.atomic
    def update(self, instance, validated_data):
        number_of_seasons = validated_data.pop("number_of_seasons", None)
        series = super().update(instance, validated_data)
        if number_of_seasons is not None:
            self._sync_seasons(series, number_of_seasons)
        return series

    def _sync_seasons(self, series, number_of_seasons):
        existing_seasons = list(series.seasons.order_by("-season_number"))
        excess_count = len(existing_seasons) - number_of_seasons
        seasons_to_remove = existing_seasons[:max(excess_count, 0)]
        season_ids_to_remove = [season.pk for season in seasons_to_remove]

        if CatalogSeason.objects.filter(
            pk__in=season_ids_to_remove,
            episodes__isnull=False,
        ).exists():
            raise serializers.ValidationError({
                "number_of_seasons": (
                    "Cannot reduce the season count while removed seasons "
                    "still contain episodes."
                )
            })

        if season_ids_to_remove:
            CatalogSeason.objects.filter(pk__in=season_ids_to_remove).delete()

        remaining_count = len(existing_seasons) - len(seasons_to_remove)
        if remaining_count >= number_of_seasons:
            return

        existing_numbers = {
            season.season_number
            for season in existing_seasons[len(seasons_to_remove):]
        }
        next_number = max(existing_numbers, default=0) + 1
        new_seasons = []
        while remaining_count + len(new_seasons) < number_of_seasons:
            if next_number not in existing_numbers:
                new_seasons.append(
                    CatalogSeason(series=series, season_number=next_number)
                )
                existing_numbers.add(next_number)
            next_number += 1
        CatalogSeason.objects.bulk_create(new_seasons)


class EpisodeSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = CatalogEpisode
        fields = [
            "id",
            "episode_number",
            "title",
            "description",
            "duration",
            "thumbnail",
            "release_date",
        ]


class SeasonSerializer(serializers.ModelSerializer):
    episodes = EpisodeSummarySerializer(many=True, read_only=True)
    episode_count = serializers.IntegerField(
        source="episodes.count",
        read_only=True,
    )

    class Meta:
        model = CatalogSeason
        fields = [
            "id",
            "series",
            "season_number",
            "title",
            "description",
            "release_date",
            "episode_count",
            "episodes",
        ]
        read_only_fields = ["id"]


class EpisodeSerializer(serializers.ModelSerializer):
    series_id = serializers.IntegerField(
        source="season.series_id",
        read_only=True,
    )
    season_number = serializers.IntegerField(
        source="season.season_number",
        read_only=True,
    )

    class Meta:
        model = CatalogEpisode
        fields = [
            "id",
            "season",
            "series_id",
            "season_number",
            "episode_number",
            "title",
            "description",
            "duration",
            "thumbnail",
            "release_date",
        ]
        read_only_fields = ["id", "series_id", "season_number"]

    def validate(self, attrs):
        season = attrs.get("season", getattr(self.instance, "season", None))
        episode_number = attrs.get(
            "episode_number",
            getattr(self.instance, "episode_number", None),
        )

        if season and episode_number is not None:
            existing = CatalogEpisode.objects.filter(
                season=season,
                episode_number=episode_number,
            )
            if self.instance:
                existing = existing.exclude(pk=self.instance.pk)
            if existing.exists():
                raise serializers.ValidationError({
                    "episode_number": (
                        "This episode number already exists in this season."
                    )
                })

        return attrs
