import django_filters

from movies.models import Movie
from series.models import Series


class MovieFilter(django_filters.FilterSet):

    year = django_filters.NumberFilter(
        field_name="release_year"
    )

    min_rating = django_filters.NumberFilter(
        field_name="rating",
        lookup_expr="gte"
    )

    max_rating = django_filters.NumberFilter(
        field_name="rating",
        lookup_expr="lte"
    )

    genre = django_filters.NumberFilter(
        field_name="genres__id"
    )

    category = django_filters.NumberFilter(
        field_name="categories__id"
    )

    language = django_filters.CharFilter(
        field_name="language",
        lookup_expr="iexact"
    )

    country = django_filters.CharFilter(
        field_name="country",
        lookup_expr="icontains"
    )

    class Meta:
        model = Movie
        fields = [
            "year",
            "min_rating",
            "max_rating",
            "genre",
            "category",
            "language",
            "country",
            "status",
        ]


class SeriesFilter(django_filters.FilterSet):

    year = django_filters.NumberFilter(
        field_name="release_year"
    )

    genre = django_filters.NumberFilter(
        field_name="genres__id"
    )

    category = django_filters.NumberFilter(
        field_name="categories__id"
    )

    class Meta:
        model = Series
        fields = [
            "year",
            "genre",
            "category",
            "status",
        ]