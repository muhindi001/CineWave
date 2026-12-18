
from django.contrib import admin

from .models import (
    CatalogEpisode,
    CatalogSeason,
    Episode,
    Season,
    Series,
    TVSeries,
)


class CatalogSeasonInline(admin.TabularInline):
    model = CatalogSeason
    extra = 0


@admin.register(Series)
class SeriesAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "release_year",
        "number_of_seasons",
        "production_status",
        "home_placement",
        "status",
    )
    list_filter = (
        "status",
        "production_status",
        "home_placement",
        "release_year",
    )
    search_fields = ("title", "description")
    prepopulated_fields = {"slug": ("title",)}
    filter_horizontal = ("categories", "genres")
    readonly_fields = ("number_of_seasons",)
    inlines = [CatalogSeasonInline]


@admin.register(CatalogEpisode)
class CatalogEpisodeAdmin(admin.ModelAdmin):
    list_display = ("title", "season", "episode_number", "duration")
    list_filter = ("season__series",)
    search_fields = ("title", "season__series__title")


@admin.register(TVSeries)
class TVSeriesAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "first_air_date",
        "is_published",
        "rating",
    )
    list_filter = (
        "is_published",
        "first_air_date",
    )
    search_fields = (
        "title",
        "description",
    )
    prepopulated_fields = {"slug": ("title",)}


class EpisodeInline(admin.TabularInline):
    model = Episode
    extra = 1


@admin.register(Season)
class SeasonAdmin(admin.ModelAdmin):

    list_display = (
        "series",
        "season_number",
        "title",
        "release_date",
        "is_active",
    )

    list_filter = (
        "is_active",
        "release_date",
    )

    search_fields = (
        "series__title",
        "title",
    )

    inlines = [EpisodeInline]


@admin.register(Episode)
class EpisodeAdmin(admin.ModelAdmin):

    list_display = (
        "title",
        "season",
        "episode_number",
        "duration",
        "is_published",
    )

    list_filter = (
        "is_published",
        "release_date",
    )

    search_fields = (
        "title",
        "season__title",
        "season__series__title",
    )
