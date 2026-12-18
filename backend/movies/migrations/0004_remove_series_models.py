from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("movies", "0003_content_home_placement"),
        ("personalization", "0002_move_series_relation_to_series_app"),
        ("reviews", "0002_move_series_relation_to_series_app"),
        ("series", "0003_move_catalog_models_from_movies"),
        ("streaming", "0003_move_episode_relation_to_series_app"),
        ("watchlist", "0002_move_series_relation_to_series_app"),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(
            database_operations=[],
            state_operations=[
                migrations.DeleteModel(name="Episode"),
                migrations.DeleteModel(name="Season"),
                migrations.DeleteModel(name="Series"),
            ],
        ),
    ]
