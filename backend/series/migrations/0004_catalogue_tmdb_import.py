from django.db import migrations, models
from django.utils.text import slugify


def copy_legacy_series(apps, schema_editor):
    database = schema_editor.connection.alias
    TVSeries = apps.get_model("series", "TVSeries")
    LegacySeason = apps.get_model("series", "Season")
    LegacyEpisode = apps.get_model("series", "Episode")
    Series = apps.get_model("series", "Series")
    CatalogSeason = apps.get_model("series", "CatalogSeason")
    CatalogEpisode = apps.get_model("series", "CatalogEpisode")

    for legacy in TVSeries.objects.using(database).all().iterator():
        series = None
        if legacy.tmdb_id is not None:
            series = Series.objects.using(database).filter(
                tmdb_id=legacy.tmdb_id
            ).first()

        slug = legacy.slug or slugify(legacy.title) or f"series-{legacy.pk}"
        if series is None and Series.objects.using(database).filter(
            slug=slug
        ).exists():
            slug = f"{slug[:240]}-tmdb-{legacy.pk}"

        series_defaults = {
            "title": legacy.title,
            "slug": slug,
            "description": legacy.description,
            "release_year": (
                legacy.first_air_date.year
                if legacy.first_air_date
                else None
            ),
            "rating": legacy.rating,
            "poster": legacy.poster.name if legacy.poster else "",
            "backdrop": legacy.backdrop.name if legacy.backdrop else "",
            "status": (
                "published"
                if legacy.tmdb_id is not None or legacy.is_published
                else "draft"
            ),
        }

        if series is None:
            series = Series.objects.using(database).create(
                tmdb_id=legacy.tmdb_id,
                **series_defaults,
            )
        else:
            for field, value in series_defaults.items():
                setattr(series, field, value)
            series.save(using=database)

        legacy_seasons = LegacySeason.objects.using(database).filter(
            series_id=legacy.pk
        )
        for legacy_season in legacy_seasons.iterator():
            season, _ = CatalogSeason.objects.using(database).get_or_create(
                series_id=series.pk,
                season_number=legacy_season.season_number,
                defaults={
                    "title": legacy_season.title,
                    "description": legacy_season.description,
                    "release_date": legacy_season.release_date,
                },
            )

            for legacy_episode in LegacyEpisode.objects.using(database).filter(
                season_id=legacy_season.pk
            ).iterator():
                CatalogEpisode.objects.using(database).get_or_create(
                    season_id=season.pk,
                    episode_number=legacy_episode.episode_number,
                    defaults={
                        "title": legacy_episode.title,
                        "description": legacy_episode.description,
                        "duration": legacy_episode.duration,
                        "thumbnail": (
                            legacy_episode.thumbnail.name
                            if legacy_episode.thumbnail
                            else ""
                        ),
                        "release_date": legacy_episode.release_date,
                    },
                )


class Migration(migrations.Migration):

    dependencies = [
        ("movies", "0004_remove_series_models"),
        ("series", "0003_move_catalog_models_from_movies"),
    ]

    operations = [
        migrations.AddField(
            model_name="series",
            name="tmdb_id",
            field=models.PositiveBigIntegerField(
                blank=True,
                db_index=True,
                null=True,
                unique=True,
            ),
        ),
        migrations.AddField(
            model_name="series",
            name="rating",
            field=models.DecimalField(
                decimal_places=1,
                default=0,
                max_digits=3,
            ),
        ),
        migrations.RunPython(
            copy_legacy_series,
            reverse_code=migrations.RunPython.noop,
        ),
    ]
