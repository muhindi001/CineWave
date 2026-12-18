from django.urls import path

from .views import (
    FeaturedSeriesView,
    MovieDiscoveryView,
    SeriesDiscoveryView,
    GlobalSearchView,
    FeaturedMoviesView,
    TrendingMoviesView,
    PopularMoviesView,
    RecentMoviesView,
    RecentSeriesView,
)


urlpatterns = [

    path(
        "search/",
        GlobalSearchView.as_view(),
        name="global-search",
    ),

    path(
        "movies/",
        MovieDiscoveryView.as_view(),
        name="discovery-movies",
    ),

    path(
        "series/",
        SeriesDiscoveryView.as_view(),
        name="discovery-series",
    ),

    path(
        "featured/",
        FeaturedMoviesView.as_view(),
        name="featured-movies",
    ),

    path(
        "trending/",
        TrendingMoviesView.as_view(),
        name="trending-movies",
    ),

    path(
        "popular/",
        PopularMoviesView.as_view(),
        name="popular-movies",
    ),

    path(
        "recent/movies/",
        RecentMoviesView.as_view(),
        name="recent-movies",
    ),

    path(
        "recent/series/",
        RecentSeriesView.as_view(),
        name="recent-series",
    ),
    path(
    "featured/series/",
    FeaturedSeriesView.as_view(),
    name="featured-series",
)

]