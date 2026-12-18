
from rest_framework import serializers

from .models import Review


class ReviewSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source="user.username",
        read_only=True
    )

    movie_title = serializers.CharField(
        source="movie.title",
        read_only=True,
        allow_null=True,
        default=None
    )

    series_title = serializers.CharField(
        source="series.title",
        read_only=True,
        allow_null=True,
        default=None
    )

    class Meta:
        model = Review

        fields = [
            "id",
            "user",
            "username",

            "movie",
            "movie_title",

            "series",
            "series_title",

            "rating",
            "title",
            "content",

            "status",

            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "user",
            "username",
            "movie_title",
            "series_title",
            "status",
            "created_at",
            "updated_at",
        ]

    # Validate rating
    def validate_rating(self, value):

        if value < 1 or value > 5:
            raise serializers.ValidationError(
                "Rating must be between 1 and 5 stars."
            )

        return value

    # Validate movie and series selection
    def validate(self, attrs):

        if self.instance is None:

            movie = attrs.get("movie")
            series = attrs.get("series")

            if bool(movie) == bool(series):
                raise serializers.ValidationError({
                    "content": (
                        "Select exactly one movie or TV series."
                    )
                })

        else:

            # Prevent changing the reviewed title.
            if (
                "movie" in attrs
                and attrs["movie"] != self.instance.movie
            ):
                raise serializers.ValidationError({
                    "movie": "You cannot change the reviewed movie."
                })

            if (
                "series" in attrs
                and attrs["series"] != self.instance.series
            ):
                raise serializers.ValidationError({
                    "series": "You cannot change the reviewed series."
                })

        return attrs

    def create(self, validated_data):

        return Review.objects.create(
            **validated_data
        )

    def update(self, instance, validated_data):

        instance.rating = validated_data.get(
            "rating",
            instance.rating
        )

        instance.title = validated_data.get(
            "title",
            instance.title
        )

        instance.content = validated_data.get(
            "content",
            instance.content
        )

        # Edited reviews require administrator approval.
        instance.status = Review.Status.PENDING

        instance.save()

        return instance
