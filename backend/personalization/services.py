
from django.db.models import Count

from movies.models import Movie
from series.models import Series
from streaming.models import WatchHistory
from .models import Favorite


def get_user_recommendations(user, limit=12):
    history = WatchHistory.objects.filter(user=user)

    watched_movie_ids = set(
        history.filter(
            movie__isnull=False
        ).values_list("movie_id", flat=True)
    )

    watched_episode_series_ids = set(
        history.filter(
            episode__isnull=False
        ).values_list(
            "episode__season__series_id",
            flat=True
        )
    )

    favorite_movie_ids = set(
        Favorite.objects.filter(
            user=user,
            movie__isnull=False
        ).values_list("movie_id", flat=True)
    )

    favorite_series_ids = set(
        Favorite.objects.filter(
            user=user,
            series__isnull=False
        ).values_list("series_id", flat=True)
    )

    excluded_movie_ids = watched_movie_ids | favorite_movie_ids

    excluded_series_ids = (
        watched_episode_series_ids | favorite_series_ids
    )

    pinned_movies = list(
        Movie.objects.filter(
            status="published",
            home_placement__in=(
                "recommended",
                "trending_and_recommended",
            ),
        )
        .prefetch_related("categories", "genres")
        .order_by("-created_at")
    )
    pinned_series = list(
        Series.objects.filter(
            status="published",
            home_placement="recommended",
        )
        .prefetch_related("categories", "genres")
        .order_by("-created_at")
    )
    pinned_movie_ids = {movie.id for movie in pinned_movies}
    pinned_series_ids = {item.id for item in pinned_series}

    movie_scores = dict(
        WatchHistory.objects.filter(
            movie__isnull=False
        )
        .values("movie_id")
        .annotate(total=Count("id"))
        .values_list("movie_id", "total")
    )

    series_scores = dict(
        WatchHistory.objects.filter(
            episode__isnull=False
        )
        .values("episode__season__series_id")
        .annotate(total=Count("id"))
        .values_list("episode__season__series_id", "total")
    )

    favorite_movie_scores = dict(
        Favorite.objects.filter(movie__isnull=False)
        .values("movie_id")
        .annotate(total=Count("id"))
        .values_list("movie_id", "total")
    )

    favorite_series_scores = dict(
        Favorite.objects.filter(series__isnull=False)
        .values("series_id")
        .annotate(total=Count("id"))
        .values_list("series_id", "total")
    )

    movies = list(
        Movie.objects.filter(home_placement="")
        .prefetch_related("categories", "genres")
        .exclude(id__in=excluded_movie_ids | pinned_movie_ids)[:100]
    )

    series = list(
        Series.objects.filter(home_placement="")
        .prefetch_related("categories", "genres")
        .exclude(id__in=excluded_series_ids | pinned_series_ids)[:100]
    )

    movies.sort(
        key=lambda item: (
            movie_scores.get(item.id, 0) * 2
            + favorite_movie_scores.get(item.id, 0) * 3
        ),
        reverse=True
    )

    series.sort(
        key=lambda item: (
            series_scores.get(item.id, 0) * 2
            + favorite_series_scores.get(item.id, 0) * 3
        ),
        reverse=True
    )

    return {
        "movies": pinned_movies + movies[:max(limit - len(pinned_movies), 0)],
        "series": pinned_series + series[:max(limit - len(pinned_series), 0)],
    }
