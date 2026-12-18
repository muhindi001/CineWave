from django.db import models
from django.utils.text import slugify


class TVSeries(models.Model):
    title = models.CharField(max_length=255)

    slug = models.SlugField(
        max_length=280,
        unique=True,
        blank=True,
    )
    
    tmdb_id = models.PositiveBigIntegerField(
        unique=True,
        null=True,
        blank=True,
        db_index=True
    )

    description = models.TextField(blank=True)

    poster = models.ImageField(
        upload_to="series/posters/",
        blank=True,
        null=True,
    )

    backdrop = models.ImageField(
        upload_to="series/backdrops/",
        blank=True,
        null=True,
    )

    rating = models.DecimalField(
        max_digits=3,
        decimal_places=1,
        default=0,
    )

    first_air_date = models.DateField(
        blank=True,
        null=True,
    )

    is_published = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class Season(models.Model):
    series = models.ForeignKey(
        "series.TVSeries",
        on_delete=models.CASCADE,
        related_name="seasons"
    )

    season_number = models.PositiveIntegerField()

    title = models.CharField(
        max_length=255,
        blank=True
    )

    description = models.TextField(
        blank=True
    )

    poster = models.ImageField(
        upload_to="seasons/",
        blank=True,
        null=True
    )

    release_date = models.DateField(
        blank=True,
        null=True
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["season_number"]
        unique_together = ("series", "season_number")

    def __str__(self):
        return f"{self.series.title} - Season {self.season_number}"


class Episode(models.Model):
    season = models.ForeignKey(
        Season,
        on_delete=models.CASCADE,
        related_name="episodes"
    )

    episode_number = models.PositiveIntegerField()

    title = models.CharField(max_length=255)

    description = models.TextField(blank=True)

    thumbnail = models.ImageField(
        upload_to="episodes/thumbnails/",
        blank=True,
        null=True
    )

    video_url = models.URLField(
        blank=True,
        null=True
    )

    duration = models.PositiveIntegerField(
        help_text="Duration in minutes",
        default=0
    )

    release_date = models.DateField(
        blank=True,
        null=True
    )

    is_published = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["episode_number"]
        unique_together = ("season", "episode_number")

    def __str__(self):
        return (
            f"{self.season.series.title} - "
            f"S{self.season.season_number} "
            f"E{self.episode_number}: {self.title}"
        )


class Series(models.Model):
    PRODUCTION_STATUS_CHOICES = [
        ("ongoing", "Ongoing"),
        ("completed", "Completed"),
    ]

    HOME_PLACEMENT_CHOICES = [
        ("", "Automatic"),
        ("trending_tv", "Trending TV"),
        ("trending_anime", "Trending Anime"),
        ("k_drama", "K-Drama"),
        ("c_drama", "C-Drama"),
        ("recommended", "Recommended for You"),
    ]

    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    tmdb_id = models.PositiveBigIntegerField(
        unique=True,
        null=True,
        blank=True,
        db_index=True,
    )
    description = models.TextField()
    release_year = models.PositiveIntegerField(blank=True, null=True)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=0)
    poster = models.ImageField(
        upload_to="series/posters/",
        blank=True,
        null=True,
    )
    backdrop = models.ImageField(
        upload_to="series/backdrops/",
        blank=True,
        null=True,
    )
    categories = models.ManyToManyField(
        "categories.Category",
        related_name="series",
        blank=True,
        db_table="movies_series_categories",
    )
    genres = models.ManyToManyField(
        "categories.Genre",
        related_name="series",
        blank=True,
        db_table="movies_series_genres",
    )
    status = models.CharField(
        max_length=20,
        choices=[
            ("draft", "Draft"),
            ("published", "Published"),
            ("archived", "Archived"),
        ],
        default="draft",
    )
    production_status = models.CharField(
        max_length=20,
        choices=PRODUCTION_STATUS_CHOICES,
        default="ongoing",
    )
    home_placement = models.CharField(
        max_length=32,
        choices=HOME_PLACEMENT_CHOICES,
        blank=True,
        default="",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "movies_series"

    @property
    def number_of_seasons(self):
        return self.seasons.count()

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class CatalogSeason(models.Model):
    series = models.ForeignKey(
        Series,
        on_delete=models.CASCADE,
        related_name="seasons",
    )
    season_number = models.PositiveIntegerField()
    title = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    release_date = models.DateField(blank=True, null=True)

    class Meta:
        db_table = "movies_season"
        ordering = ["season_number"]
        constraints = [
            models.UniqueConstraint(
                fields=["series", "season_number"],
                name="unique_series_season",
            )
        ]

    def __str__(self):
        return f"{self.series.title} - Season {self.season_number}"


class CatalogEpisode(models.Model):
    season = models.ForeignKey(
        CatalogSeason,
        on_delete=models.CASCADE,
        related_name="episodes",
    )
    episode_number = models.PositiveIntegerField()
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    duration = models.PositiveIntegerField(
        default=0,
        help_text="Duration in minutes",
    )
    thumbnail = models.ImageField(
        upload_to="episodes/",
        blank=True,
        null=True,
    )
    release_date = models.DateField(blank=True, null=True)

    class Meta:
        db_table = "movies_episode"
        ordering = ["episode_number"]
        constraints = [
            models.UniqueConstraint(
                fields=["season", "episode_number"],
                name="unique_season_episode",
            )
        ]

    def __str__(self):
        return f"{self.season} - Episode {self.episode_number}: {self.title}"
