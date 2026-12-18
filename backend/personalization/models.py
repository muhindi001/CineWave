
from django.conf import settings
from django.db import models
from django.db.models import Q


class UserProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile"
    )

    display_name = models.CharField(
        max_length=100,
        blank=True
    )

    bio = models.TextField(
        max_length=500,
        blank=True
    )

    avatar = models.ImageField(
        upload_to="profiles/avatars/",
        blank=True,
        null=True
    )

    preferred_languages = models.JSONField(
        default=list,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user} Profile"



class Favorite(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="favorites"
    )

    movie = models.ForeignKey(
        "movies.Movie",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="user_favorites"
    )

    series = models.ForeignKey(
        "series.Series",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="user_favorites"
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
                name="favorite_exactly_one_title"
            ),
            models.UniqueConstraint(
                fields=["user", "movie"],
                condition=Q(movie__isnull=False),
                name="unique_user_favorite_movie"
            ),
            models.UniqueConstraint(
                fields=["user", "series"],
                condition=Q(series__isnull=False),
                name="unique_user_favorite_series"
            ),
        ]

    def __str__(self):
        title = self.movie or self.series
        return f"{self.user} - {title}"