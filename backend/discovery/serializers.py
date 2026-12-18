from rest_framework import serializers

from movies.models import Movie
from series.models import Series


class DiscoveryMovieSerializer(serializers.ModelSerializer):

    content_type = serializers.SerializerMethodField()

    class Meta:
        model = Movie
        fields = [
            "id",
            "content_type",
            "title",
            "slug",
            "description",
            "release_year",
            "duration",
            "language",
            "country",
            "poster",
            "backdrop",
            "rating",
            "is_featured",
        ]

    def get_content_type(self, obj):
        return "movie"


class DiscoverySeriesSerializer(serializers.ModelSerializer):

    content_type = serializers.SerializerMethodField()

    class Meta:
        model = Series
        fields = [
            "id",
            "content_type",
            "title",
            "slug",
            "description",
            "release_year",
            "poster",
            "backdrop",
        ]

    def get_content_type(self, obj):
        return "series"