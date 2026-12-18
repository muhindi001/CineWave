from rest_framework import serializers

from .models import Movie, Person, MovieCredit
from categories.models import Category, Genre


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
        ]


class GenreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Genre
        fields = [
            "id",
            "name",
            "slug",
            "description",
        ]


class PersonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Person
        fields = [
            "id",
            "name",
            "biography",
            "photo",
            "date_of_birth",
            "nationality",
        ]


class MovieCreditSerializer(serializers.ModelSerializer):
    person_details = PersonSerializer(
        source="person",
        read_only=True
    )

    class Meta:
        model = MovieCredit
        fields = [
            "id",
            "person",
            "person_details",
            "role",
            "character_name",
        ]

class MovieDetailSerializer(serializers.ModelSerializer):

    class Meta:
        model = Movie

        fields = [
            "id",
            "title",
            "description",
            "poster",
            "backdrop",
            "rating",
            "release_date",
            "duration",
        ]


class MovieSerializer(serializers.ModelSerializer):
    categories = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Category.objects.all(),
        required=False,
    )

    genres = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Genre.objects.all(),
        required=False,
    )

    credits = MovieCreditSerializer(
        many=True,
        read_only=True
    )

    category_details = CategorySerializer(
        source="categories",
        many=True,
        read_only=True
    )

    genre_details = GenreSerializer(
        source="genres",
        many=True,
        read_only=True
    )

    class Meta:
        model = Movie
        fields = [
            "id",
            "title",
            "slug",
            "tmdb_id",
            "description",
            "release_date",
            "release_year",
            "duration",
            "language",
            "country",
            "poster",
            "backdrop",
            "trailer_url",
            "categories",
            "category_details",
            "genres",
            "genre_details",
            "rating",
            "is_featured",
            "status",
            "home_placement",
            "credits",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "slug",
            "created_at",
            "updated_at",
        ]

    def validate_title(self, value):
        return value.strip()