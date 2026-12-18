from django.urls import path, include
from rest_framework.routers import SimpleRouter

from .views import (
    MovieDetailView,
    MovieViewSet,
    PersonViewSet,
    MovieCreditViewSet,
    TMDBMovieImportView,
    TMDBMovieLookupView,
)

from .catalog_views import CategoryViewSet, GenreViewSet
from .views import TMDBMovieSearchTestView
router = SimpleRouter()

router.register("", MovieViewSet, basename="movie")
router.register("people", PersonViewSet, basename="person")
router.register("credits", MovieCreditViewSet, basename="credit")
router.register("categories", CategoryViewSet, basename="category")
router.register("genres", GenreViewSet, basename="genre")


urlpatterns = [
    path(
        "tmdb/lookup/<int:tmdb_id>/",
        TMDBMovieLookupView.as_view(),
        name="tmdb-movie-lookup",
    ),
    path("", include(router.urls)),
    path("<int:pk>/",MovieDetailView.as_view(),name="movie-detail"),
    path(
        "tmdb/test/movies/search/",
        TMDBMovieSearchTestView.as_view(),
        name="tmdb-movie-search-test",
    ),
    # path(
    #     "tmdb/test/movies/<int:movie_id>/",
    #     TMDBMovieDetailsTestView.as_view(),
    #     name="tmdb-movie-details-test",
    # ),
    
    path(
        "tmdb/import/movie/<int:tmdb_id>/",
        TMDBMovieImportView.as_view(),
        name="tmdb-import-movie"
    ),
]