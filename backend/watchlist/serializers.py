
from rest_framework import serializers
from .models import Watchlist


class WatchlistSerializer(serializers.ModelSerializer):

    movie_title = serializers.CharField(
        source="movie.title",
        read_only=True,
        default=None
    )

    series_title = serializers.CharField(
        source="series.title",
        read_only=True,
        default=None
    )

    class Meta:
        model = Watchlist

        fields = [
            "id",
            "user",
            "movie",
            "movie_title",
            "series",
            "series_title",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "user",
            "created_at",
        ]

    def validate(self, attrs):

        if self.instance is None:
            movie = attrs.get("movie")
            series = attrs.get("series")

            if bool(movie) == bool(series):
                raise serializers.ValidationError(
                    "Select exactly one movie or series."
                )

        return attrs
