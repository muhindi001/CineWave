from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("movies", "0006_movie_trending_anime"),
    ]

    operations = [
        migrations.AddField(
            model_name="movie",
            name="tmdb_id",
            field=models.PositiveBigIntegerField(
                blank=True,
                db_index=True,
                null=True,
                unique=True,
            ),
        ),
    ]
