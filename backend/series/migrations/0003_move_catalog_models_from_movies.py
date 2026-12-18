import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("categories", "0001_initial"),
        ("movies", "0003_content_home_placement"),
        ("series", "0002_tvseries_tmdb_id"),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(
            database_operations=[],
            state_operations=[
                migrations.CreateModel(
                    name="Series",
                    fields=[
                        (
                            "id",
                            models.BigAutoField(
                                auto_created=True,
                                primary_key=True,
                                serialize=False,
                                verbose_name="ID",
                            ),
                        ),
                        ("title", models.CharField(max_length=255)),
                        (
                            "slug",
                            models.SlugField(
                                blank=True,
                                max_length=280,
                                unique=True,
                            ),
                        ),
                        ("description", models.TextField()),
                        (
                            "release_year",
                            models.PositiveIntegerField(blank=True, null=True),
                        ),
                        (
                            "poster",
                            models.ImageField(
                                blank=True,
                                null=True,
                                upload_to="series/posters/",
                            ),
                        ),
                        (
                            "backdrop",
                            models.ImageField(
                                blank=True,
                                null=True,
                                upload_to="series/backdrops/",
                            ),
                        ),
                        (
                            "status",
                            models.CharField(
                                choices=[
                                    ("draft", "Draft"),
                                    ("published", "Published"),
                                    ("archived", "Archived"),
                                ],
                                default="draft",
                                max_length=20,
                            ),
                        ),
                        (
                            "production_status",
                            models.CharField(
                                choices=[
                                    ("ongoing", "Ongoing"),
                                    ("completed", "Completed"),
                                ],
                                default="ongoing",
                                max_length=20,
                            ),
                        ),
                        (
                            "home_placement",
                            models.CharField(
                                blank=True,
                                choices=[
                                    ("", "Automatic"),
                                    ("trending_tv", "Trending TV"),
                                    ("trending_anime", "Trending Anime"),
                                    ("k_drama", "K-Drama"),
                                    ("c_drama", "C-Drama"),
                                    ("recommended", "Recommended for You"),
                                ],
                                default="",
                                max_length=32,
                            ),
                        ),
                        ("created_at", models.DateTimeField(auto_now_add=True)),
                        (
                            "categories",
                            models.ManyToManyField(
                                blank=True,
                                db_table="movies_series_categories",
                                related_name="series",
                                to="categories.category",
                            ),
                        ),
                        (
                            "genres",
                            models.ManyToManyField(
                                blank=True,
                                db_table="movies_series_genres",
                                related_name="series",
                                to="categories.genre",
                            ),
                        ),
                    ],
                    options={"db_table": "movies_series"},
                ),
                migrations.CreateModel(
                    name="CatalogSeason",
                    fields=[
                        (
                            "id",
                            models.BigAutoField(
                                auto_created=True,
                                primary_key=True,
                                serialize=False,
                                verbose_name="ID",
                            ),
                        ),
                        ("season_number", models.PositiveIntegerField()),
                        ("title", models.CharField(blank=True, max_length=200)),
                        ("description", models.TextField(blank=True)),
                        ("release_date", models.DateField(blank=True, null=True)),
                        (
                            "series",
                            models.ForeignKey(
                                on_delete=django.db.models.deletion.CASCADE,
                                related_name="seasons",
                                to="series.series",
                            ),
                        ),
                    ],
                    options={
                        "db_table": "movies_season",
                        "ordering": ["season_number"],
                    },
                ),
                migrations.CreateModel(
                    name="CatalogEpisode",
                    fields=[
                        (
                            "id",
                            models.BigAutoField(
                                auto_created=True,
                                primary_key=True,
                                serialize=False,
                                verbose_name="ID",
                            ),
                        ),
                        ("episode_number", models.PositiveIntegerField()),
                        ("title", models.CharField(max_length=255)),
                        ("description", models.TextField(blank=True)),
                        (
                            "duration",
                            models.PositiveIntegerField(
                                default=0,
                                help_text="Duration in minutes",
                            ),
                        ),
                        (
                            "thumbnail",
                            models.ImageField(
                                blank=True,
                                null=True,
                                upload_to="episodes/",
                            ),
                        ),
                        ("release_date", models.DateField(blank=True, null=True)),
                        (
                            "season",
                            models.ForeignKey(
                                on_delete=django.db.models.deletion.CASCADE,
                                related_name="episodes",
                                to="series.catalogseason",
                            ),
                        ),
                    ],
                    options={
                        "db_table": "movies_episode",
                        "ordering": ["episode_number"],
                    },
                ),
                migrations.AddConstraint(
                    model_name="catalogseason",
                    constraint=models.UniqueConstraint(
                        fields=("series", "season_number"),
                        name="unique_series_season",
                    ),
                ),
                migrations.AddConstraint(
                    model_name="catalogepisode",
                    constraint=models.UniqueConstraint(
                        fields=("season", "episode_number"),
                        name="unique_season_episode",
                    ),
                ),
            ],
        ),
    ]
