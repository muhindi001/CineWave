
from django.conf import settings
from django.db import models
from django.db.models import Q
from django.core.validators import MinValueValidator, MaxValueValidator


class Review(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="reviews"
    )

    movie = models.ForeignKey(
        "movies.Movie",
        on_delete=models.CASCADE,
        related_name="reviews",
        blank=True,
        null=True
    )

    series = models.ForeignKey(
        "series.Series",
        on_delete=models.CASCADE,
        related_name="reviews",
        blank=True,
        null=True
    )

    rating = models.PositiveSmallIntegerField(
        validators=[
            MinValueValidator(1),
            MaxValueValidator(10)
        ]
    )

    comment = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(movie__isnull=False, series__isnull=True)
                    | Q(movie__isnull=True, series__isnull=False)
                ),
                name="review_one_content_only"
            ),
            models.UniqueConstraint(
                fields=["user", "movie"],
                condition=Q(movie__isnull=False),
                name="unique_user_movie_review"
            ),
            models.UniqueConstraint(
                fields=["user", "series"],
                condition=Q(series__isnull=False),
                name="unique_user_series_review"
            ),
        ]

    def __str__(self):
        return f"{self.user} - {self.rating}/10"
