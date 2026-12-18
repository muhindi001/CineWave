
from django.db import models
from django.utils.text import slugify


class Movie(models.Model):

    STATUS_CHOICES = [
        ("draft", "Draft"),
        ("published", "Published"),
        ("archived", "Archived"),
    ]

    HOME_PLACEMENT_CHOICES = [
        ("", "Automatic"),
        ("trending_movie", "Trending Movie"),
        ("trending_anime", "Trending Anime"),
        ("trending_and_recommended", "Trending Movie and Recommended"),
        ("western_movie", "Western Movie"),
        ("recommended", "Recommended for You"),
    ]

    title = models.CharField(max_length=255)

    slug = models.SlugField(
        max_length=280,
        unique=True,
        blank=True
    )

    tmdb_id = models.PositiveBigIntegerField(
        unique=True,
        null=True,
        blank=True,
        db_index=True,
    )

    description = models.TextField()

    release_date = models.DateField(
        blank=True,
        null=True
    )

    release_year = models.PositiveIntegerField(
        blank=True,
        null=True
    )

    duration = models.PositiveIntegerField(
        help_text="Duration in minutes",
        default=0
    )

    language = models.CharField(
        max_length=100,
        blank=True
    )

    country = models.CharField(
        max_length=100,
        blank=True
    )

    poster = models.ImageField(
        upload_to="posters/",
        blank=True,
        null=True
    )

    backdrop = models.ImageField(
        upload_to="backdrops/",
        blank=True,
        null=True
    )

    trailer_url = models.URLField(blank=True)

    categories = models.ManyToManyField(
        "categories.Category",
        related_name="movies",
        blank=True
    )

    genres = models.ManyToManyField(
        "categories.Genre",
        related_name="movies",
        blank=True
    )

    rating = models.DecimalField(
        max_digits=3,
        decimal_places=1,
        default=0
    )

    is_featured = models.BooleanField(default=False)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="draft"
    )

    home_placement = models.CharField(
        max_length=32,
        choices=HOME_PLACEMENT_CHOICES,
        blank=True,
        default="trending_and_recommended",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title

    class Meta:
        ordering = ["-created_at"]

class Person(models.Model):

    name = models.CharField(max_length=200)

    biography = models.TextField(blank=True)

    photo = models.ImageField(
        upload_to="people/",
        blank=True,
        null=True
    )

    date_of_birth = models.DateField(
        blank=True,
        null=True
    )

    nationality = models.CharField(
        max_length=100,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class MovieCredit(models.Model):

    ROLE_CHOICES = [
        ("actor", "Actor"),
        ("director", "Director"),
        ("writer", "Writer"),
        ("producer", "Producer"),
        ("cinematographer", "Cinematographer"),
    ]

    movie = models.ForeignKey(
        Movie,
        on_delete=models.CASCADE,
        related_name="credits"
    )

    person = models.ForeignKey(
        Person,
        on_delete=models.CASCADE,
        related_name="movie_credits"
    )

    role = models.CharField(
        max_length=30,
        choices=ROLE_CHOICES
    )

    character_name = models.CharField(
        max_length=200,
        blank=True
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["movie", "person", "role"],
                name="unique_movie_person_role"
            )
        ]

    def __str__(self):
        return f"{self.person.name} - {self.role} - {self.movie.title}"

class ProductionCompany(models.Model):

    name = models.CharField(
        max_length=200,
        unique=True
    )

    logo = models.ImageField(
        upload_to="companies/",
        blank=True,
        null=True
    )

    country = models.CharField(
        max_length=100,
        blank=True
    )

    website = models.URLField(blank=True)

    def __str__(self):
        return self.name


class MovieProduction(models.Model):

    movie = models.ForeignKey(
        Movie,
        on_delete=models.CASCADE,
        related_name="productions"
    )

    company = models.ForeignKey(
        ProductionCompany,
        on_delete=models.CASCADE,
        related_name="movie_productions"
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["movie", "company"],
                name="unique_movie_production_company"
            )
        ]

    def __str__(self):
        return f"{self.movie.title} - {self.company.name}"


