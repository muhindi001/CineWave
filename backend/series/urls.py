
from django.urls import path
from rest_framework.routers import SimpleRouter

from .views import (
    SeriesDetailView,
    SeasonListView,
    SeasonDetailView,
    EpisodeListView,
    EpisodeDetailView,
    TMDBSeriesImportView,
    TMDBSeriesDetailsTestView,
    TMDBSeriesSearchTestView,
    TMDBSeriesLookupView,
)
from .catalog_views import (
    EpisodeViewSet as CatalogEpisodeViewSet,
    SeasonEpisodeListView,
    SeasonViewSet as CatalogSeasonViewSet,
    SeriesSeasonListView,
    SeriesViewSet as CatalogSeriesViewSet,
)

catalog_router = SimpleRouter()
catalog_router.register("series", CatalogSeriesViewSet, basename="series")
catalog_router.register(
    "seasons",
    CatalogSeasonViewSet,
    basename="series-season",
)
catalog_router.register(
    "episodes",
    CatalogEpisodeViewSet,
    basename="series-episode",
)
catalog_router.register(
    "series/seasons",
    CatalogSeasonViewSet,
    basename="nested-series-season",
)
catalog_router.register(
    "series/episodes",
    CatalogEpisodeViewSet,
    basename="nested-series-episode",
)

urlpatterns = [
    path(
        "series/tmdb/test/series/search/",
        TMDBSeriesSearchTestView.as_view(),
        name="tmdb-series-search-test",
    ),
    path(
        "series/tmdb/test/series/<int:series_id>/",
        TMDBSeriesDetailsTestView.as_view(),
        name="tmdb-series-details-test",
    ),
    path(
        "series/tmdb/lookup/<int:tmdb_id>/",
        TMDBSeriesLookupView.as_view(),
        name="tmdb-series-lookup",
    ),
    path(
        "series/tmdb/import/<int:tmdb_id>/",
        TMDBSeriesImportView.as_view(),
        name="tmdb-series-import",
    ),
    path(
        "series/<int:series_id>/seasons/",
        SeriesSeasonListView.as_view(),
        name="catalog-series-season-list",
    ),
    path(
        "series/seasons/<int:season_id>/episodes/",
        SeasonEpisodeListView.as_view(),
        name="catalog-series-episode-list",
    ),
    *catalog_router.urls,
    path(
        "tmdb/series/<int:pk>/",
        SeriesDetailView.as_view(),
        name="tmdb-series-detail",
    ),
    path(
        "tmdb/series/<int:series_id>/seasons/",
        SeasonListView.as_view(),
        name="tmdb-season-list",
    ),
    path(
        "tmdb/seasons/<int:pk>/",
        SeasonDetailView.as_view(),
        name="tmdb-season-detail",
    ),
    path(
        "tmdb/seasons/<int:season_id>/episodes/",
        EpisodeListView.as_view(),
        name="tmdb-episode-list",
    ),
    path(
        "tmdb/episodes/<int:pk>/",
        EpisodeDetailView.as_view(),
        name="tmdb-episode-detail",
    ),
    path(
        "tmdb/import/series/<int:tmdb_id>/",
        TMDBSeriesImportView.as_view(),
        name="tmdb-series-import-legacy",
    ),
]
