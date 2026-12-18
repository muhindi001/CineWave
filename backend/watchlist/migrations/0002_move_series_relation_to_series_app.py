import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("watchlist", "0001_initial"),
        ("series", "0003_move_catalog_models_from_movies"),
    ]

    operations = [
        migrations.AlterField(
            model_name="watchlist",
            name="series",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                related_name="saved_by",
                to="series.series",
            ),
        ),
    ]
