from rest_framework import serializers
from .models import UserProfile, Favorite


class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source="user.username",
        read_only=True
    )

    email = serializers.EmailField(
        source="user.email",
        read_only=True
    )

    avatar_url = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = [
            "id",
            "username",
            "email",
            "display_name",
            "bio",
            "avatar",
            "avatar_url",
            "preferred_languages",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "username",
            "email",
            "created_at",
            "updated_at",
        ]

    def get_avatar_url(self, obj):
        if not obj.avatar:
            return None

        request = self.context.get("request")
        url = obj.avatar.url

        return request.build_absolute_uri(url) if request else url


class FavoriteSerializer(serializers.ModelSerializer):
    content_type = serializers.SerializerMethodField()
    title = serializers.SerializerMethodField()
    poster = serializers.SerializerMethodField()
    tmdb_id = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    rating = serializers.SerializerMethodField()
    release_date = serializers.SerializerMethodField()
    release_year = serializers.SerializerMethodField()
    country = serializers.SerializerMethodField()
    language = serializers.SerializerMethodField()
    category_details = serializers.SerializerMethodField()
    genre_details = serializers.SerializerMethodField()

    class Meta:
        model = Favorite
        fields = [
            "id",
            "content_type",
            "movie",
            "series",
            "title",
            "poster",
            "tmdb_id",
            "description",
            "rating",
            "release_date",
            "release_year",
            "country",
            "language",
            "category_details",
            "genre_details",
            "created_at",
        ]

        read_only_fields = fields

    def get_content_type(self, obj):
        return "movie" if obj.movie_id else "series"

    def get_title(self, obj):
        content = self._get_content(obj)
        return getattr(content, "title", "")

    def get_poster(self, obj):
        content = self._get_content(obj)
        poster = getattr(content, "poster", None)

        if not poster:
            return None

        try:
            url = poster.url
        except (ValueError, AttributeError):
            return None

        request = self.context.get("request")
        return request.build_absolute_uri(url) if request else url

    def get_tmdb_id(self, obj):
        return getattr(self._get_content(obj), "tmdb_id", None)

    def get_description(self, obj):
        return getattr(self._get_content(obj), "description", "")

    def get_rating(self, obj):
        return getattr(self._get_content(obj), "rating", None)

    def get_release_date(self, obj):
        release_date = getattr(self._get_content(obj), "release_date", None)
        return release_date.isoformat() if release_date else None

    def get_release_year(self, obj):
        content = self._get_content(obj)
        return getattr(content, "release_year", None) or (
            getattr(getattr(content, "release_date", None), "year", None)
        )

    def get_country(self, obj):
        return getattr(self._get_content(obj), "country", "")

    def get_language(self, obj):
        return getattr(self._get_content(obj), "language", "")

    def get_category_details(self, obj):
        content = self._get_content(obj)
        categories = getattr(content, "categories", None)
        if categories is None:
            return []
        return [{"id": item.id, "name": item.name} for item in categories.all()]

    def get_genre_details(self, obj):
        content = self._get_content(obj)
        genres = getattr(content, "genres", None)
        if genres is None:
            return []
        return [{"id": item.id, "name": item.name} for item in genres.all()]

    @staticmethod
    def _get_content(obj):
        return obj.movie or obj.series


class RecommendedContentSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    title = serializers.CharField()
    tmdb_id = serializers.IntegerField(read_only=True, allow_null=True)
    poster = serializers.SerializerMethodField()
    rating = serializers.FloatField(read_only=True)
    description = serializers.CharField(
        required=False,
        allow_blank=True
    )
    release_date = serializers.SerializerMethodField()
    release_year = serializers.SerializerMethodField()
    category_details = serializers.SerializerMethodField()
    genre_details = serializers.SerializerMethodField()

    def get_poster(self, obj):
        poster = getattr(obj, "poster", None)

        if not poster:
            return None

        try:
            url = poster.url
        except (ValueError, AttributeError):
            return None

        request = self.context.get("request")
        return request.build_absolute_uri(url) if request else url

    def get_release_date(self, obj):
        release_date = getattr(obj, "release_date", None)
        return release_date.isoformat() if release_date else None

    def get_release_year(self, obj):
        return getattr(obj, "release_year", None) or getattr(
            getattr(obj, "release_date", None),
            "year",
            None,
        )

    def get_category_details(self, obj):
        return self._get_relation_details(obj, "categories")

    def get_genre_details(self, obj):
        return self._get_relation_details(obj, "genres")

    @staticmethod
    def _get_relation_details(obj, relation_name):
        relation = getattr(obj, relation_name, None)
        if relation is None:
            return []

        return [
            {"id": item.id, "name": item.name}
            for item in relation.all()
        ]