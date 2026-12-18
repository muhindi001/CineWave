import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("series", "0003_move_catalog_models_from_movies"),
        ("streaming", "0002_subtitletrack"),
    ]

    operations = [
        migrations.AlterField(
            model_name="videosource",
            name="episode",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                related_name="video_sources",
                to="series.catalogepisode",
            ),
        ),
        migrations.AlterField(
            model_name="watchhistory",
            name="episode",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                related_name="watch_history",
                to="series.catalogepisode",
            ),
        ),
    ]
