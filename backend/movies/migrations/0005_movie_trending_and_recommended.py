from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("movies", "0004_remove_series_models"),
    ]

    operations = [
        migrations.AlterField(
            model_name="movie",
            name="home_placement",
            field=models.CharField(
                blank=True,
                choices=[
                    ("", "Automatic"),
                    ("trending_movie", "Trending Movie"),
                    (
                        "trending_and_recommended",
                        "Trending Movie and Recommended",
                    ),
                    ("western_movie", "Western Movie"),
                    ("recommended", "Recommended for You"),
                ],
                default="trending_and_recommended",
                max_length=32,
            ),
        ),
    ]
