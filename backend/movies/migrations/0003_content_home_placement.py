from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("movies", "0002_series_production_status"),
    ]

    operations = [
        migrations.AddField(
            model_name="movie",
            name="home_placement",
            field=models.CharField(
                blank=True,
                choices=[
                    ("", "Automatic"),
                    ("trending_movie", "Trending Movie"),
                    ("western_movie", "Western Movie"),
                    ("recommended", "Recommended for You"),
                ],
                default="",
                max_length=32,
            ),
        ),
        migrations.AddField(
            model_name="series",
            name="home_placement",
            field=models.CharField(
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
    ]
