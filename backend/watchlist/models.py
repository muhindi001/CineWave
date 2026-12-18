
from django.conf import settings
from django.db import models
from django.db.models import Q


class Watchlist(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="watchlist"
    )

    movie = models.ForeignKey(
        "movies.Movie",
        on_delete=models.CASCADE,
        related_name="saved_by",
        blank=True,
        null=True
    )

    series = models.ForeignKey(
        "series.Series",
        on_delete=models.CASCADE,
        related_name="saved_by",
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(movie__isnull=False, series__isnull=True)
                    | Q(movie__isnull=True, series__isnull=False)
                ),
                name="watchlist_one_content_only"
            ),
            models.UniqueConstraint(
                fields=["user", "movie"],
                condition=Q(movie__isnull=False),
                name="unique_user_watchlist_movie"
            ),
            models.UniqueConstraint(
                fields=["user", "series"],
                condition=Q(series__isnull=False),
                name="unique_user_watchlist_series"
            ),
        ]

    def __str__(self):
        return f"{self.user} - {self.movie or self.series}"
