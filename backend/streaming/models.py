
from django.db import models
from django.db.models import Q


class VideoSource(models.Model):

    QUALITY_CHOICES = [
        ("360p", "360p"),
        ("480p", "480p"),
        ("720p", "720p HD"),
        ("1080p", "1080p Full HD"),
        ("1440p", "1440p 2K"),
        ("2160p", "2160p 4K"),
    ]

    movie = models.ForeignKey(
        "movies.Movie",
        on_delete=models.CASCADE,
        related_name="video_sources",
        blank=True,
        null=True
    )

    episode = models.ForeignKey(
        "series.CatalogEpisode",
        on_delete=models.CASCADE,
        related_name="video_sources",
        blank=True,
        null=True
    )

    quality = models.CharField(
        max_length=20,
        choices=QUALITY_CHOICES,
        default="720p"
    )

    source_url = models.URLField(
        max_length=1000
    )

    provider = models.CharField(
        max_length=100,
        blank=True
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(movie__isnull=False, episode__isnull=True)
                    | Q(movie__isnull=True, episode__isnull=False)
                ),
                name="video_source_one_content_only"
            )
        ]

    def __str__(self):
        content = self.movie or self.episode
        return f"{content} - {self.quality}"

class SubtitleTrack(models.Model):
    LANGUAGE_CHOICES = [
        ("en", "English"),
        ("sw", "Swahili"),
        ("fr", "French"),
        ("es", "Spanish"),
        ("ar", "Arabic"),
    ]

    movie = models.ForeignKey(
        "movies.Movie",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="subtitle_tracks"
    )

    episode = models.ForeignKey(
        "series.Episode",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="subtitle_tracks"
    )

    language = models.CharField(
        max_length=10,
        choices=LANGUAGE_CHOICES
    )

    label = models.CharField(max_length=100)

    file = models.FileField(
        upload_to="private/subtitles/"
    )

    is_default = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["language", "label"]
        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(movie__isnull=False, episode__isnull=True)
                    | Q(movie__isnull=True, episode__isnull=False)
                ),
                name="subtitle_exactly_one_content"
            )
        ]

    def __str__(self):
        return self.label

class WatchHistory(models.Model):

    user = models.ForeignKey(
        "users.User",
        on_delete=models.CASCADE,
        related_name="watch_history"
    )

    movie = models.ForeignKey(
        "movies.Movie",
        on_delete=models.CASCADE,
        related_name="watch_history",
        blank=True,
        null=True
    )

    episode = models.ForeignKey(
        "series.CatalogEpisode",
        on_delete=models.CASCADE,
        related_name="watch_history",
        blank=True,
        null=True
    )

    progress_seconds = models.PositiveIntegerField(default=0)

    completed = models.BooleanField(default=False)

    last_watched = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-last_watched"]

        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(movie__isnull=False, episode__isnull=True)
                    | Q(movie__isnull=True, episode__isnull=False)
                ),
                name="history_one_content_only"
            )
        ]

    def __str__(self):
        return f"{self.user} - {self.movie or self.episode}"
