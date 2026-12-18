
import requests

from django.core.files.base import ContentFile
from django.db import transaction
from django.utils.text import slugify
from django.utils.dateparse import parse_date

from categories.models import Genre
from series.models import (
    CatalogEpisode,
    CatalogSeason,
    Episode,
    Season,
    Series as CatalogSeries,
    TVSeries,
)
from movies.services.tmdb import TMDBService


class TMDBImportService:

    def __init__(self):
        self.tmdb = TMDBService()

    def download_image(self, image_path, image_field, filename):
        """
        Download an image from TMDB and save it to an ImageField.
        """
        if not image_path:
            return

        image_url = (
            image_path
            if image_path.startswith("http")
            else self.tmdb.get_poster_url(image_path)
        )

        if not image_url:
            return

        try:
            response = requests.get(image_url, timeout=30)
            response.raise_for_status()

            image_field.save(
                filename,
                ContentFile(response.content),
                save=False
            )

        except requests.RequestException as error:
            raise Exception(
                f"Could not download image {image_url}: {error}"
            )

    def make_unique_slug(self, title, tmdb_id):
        base_slug = slugify(title) or f"series-{tmdb_id}"
        return f"{base_slug}-{tmdb_id}"

    @transaction.atomic
    def import_series(self, tmdb_id):
        """
        Import a TV series, its seasons, and all available episodes.
        """

        # 1. Retrieve complete series information.
        data = self.tmdb.get_series_details(tmdb_id)

        title = data.get("title") or f"Series {tmdb_id}"
        first_air_date = data.get("release_date")

        # 2. Create or update the main series.
        series, created = TVSeries.objects.update_or_create(
            tmdb_id=tmdb_id,
            defaults={
                "title": title,
                "slug": self.make_unique_slug(title, tmdb_id),
                "description": data.get("overview") or "",
                "first_air_date": first_air_date or None,
                "rating": data.get("rating") or 0,
            }
        )

        # 3. Download series poster and backdrop.
        poster_path = data.get("poster_path")
        backdrop_path = data.get("backdrop")

        if poster_path:
            self.download_image(
                poster_path,
                series.poster,
                f"series/{tmdb_id}_poster.jpg"
            )

        if backdrop_path:
            self.download_image(
                backdrop_path,
                series.backdrop,
                f"series/{tmdb_id}_backdrop.jpg"
            )

        series.save()

        air_date = parse_date(first_air_date) if first_air_date else None
        catalogue_series, catalogue_created = (
            CatalogSeries.objects.update_or_create(
                tmdb_id=tmdb_id,
                defaults={
                    "title": title,
                    "slug": self.make_unique_slug(title, tmdb_id),
                    "description": data.get("overview") or "",
                    "release_year": air_date.year if air_date else None,
                    "rating": data.get("rating") or 0,
                    "poster": series.poster.name if series.poster else "",
                    "backdrop": (
                        series.backdrop.name if series.backdrop else ""
                    ),
                    "status": "published",
                    "production_status": (
                        "completed"
                        if data.get("status") == "Ended"
                        else "ongoing"
                    ),
                },
            )
        )
        catalogue_genres = [
            Genre.objects.get_or_create(name=genre["name"])[0]
            for genre in data.get("genres", [])
            if genre.get("name")
        ]
        catalogue_series.genres.set(catalogue_genres)

        imported_seasons = 0
        imported_episodes = 0

        # 4. Retrieve all seasons.
        for season_data in data.get("seasons", []):

            season_number = season_data.get("season_number")

            if season_number is None:
                continue

            # TMDB gives detailed episode information per season.
            season_details = self.tmdb.request(
                f"tv/{tmdb_id}/season/{season_number}"
            )

            season_title = (
                season_details.get("name")
                or season_data.get("name")
                or f"Season {season_number}"
            )

            season, _ = Season.objects.update_or_create(
                series=series,
                season_number=season_number,
                defaults={
                    "title": season_title,
                    "description": (
                        season_details.get("overview")
                        or season_data.get("overview")
                        or ""
                    ),
                    "release_date": (
                        season_details.get("air_date")
                        or None
                    ),
                    "is_active": True,
                }
            )

            # Download season poster.
            season_poster = season_details.get("poster_path")

            if season_poster:
                self.download_image(
                    season_poster,
                    season.poster,
                    f"series/{tmdb_id}/season_{season_number}.jpg"
                )

            season.save()
            catalogue_season, _ = CatalogSeason.objects.update_or_create(
                series=catalogue_series,
                season_number=season_number,
                defaults={
                    "title": season_title,
                    "description": season.description,
                    "release_date": season.release_date,
                },
            )
            imported_seasons += 1

            # 5. Import episodes belonging to this season.
            for episode_data in season_details.get("episodes", []):

                episode_number = episode_data.get("episode_number")

                if episode_number is None:
                    continue

                runtime = episode_data.get("runtime")

                episode, _ = Episode.objects.update_or_create(
                    season=season,
                    episode_number=episode_number,
                    defaults={
                        "title": (
                            episode_data.get("name")
                            or f"Episode {episode_number}"
                        ),
                        "description": (
                            episode_data.get("overview") or ""
                        ),
                        "duration": runtime or 0,
                        "release_date": (
                            episode_data.get("air_date") or None
                        ),
                    }
                )

                # Download episode thumbnail.
                still_path = episode_data.get("still_path")

                if still_path:
                    self.download_image(
                        still_path,
                        episode.thumbnail,
                        (
                            f"series/{tmdb_id}/"
                            f"season_{season_number}_"
                            f"episode_{episode_number}.jpg"
                        )
                    )

                # Do not overwrite video_url or is_published.
                # Those are managed by the CineWave administrator.
                episode.save()
                CatalogEpisode.objects.update_or_create(
                    season=catalogue_season,
                    episode_number=episode_number,
                    defaults={
                        "title": episode.title,
                        "description": episode.description,
                        "duration": episode.duration,
                        "thumbnail": (
                            episode.thumbnail.name if episode.thumbnail else ""
                        ),
                        "release_date": episode.release_date,
                    },
                )
                imported_episodes += 1

        return {
            "created": catalogue_created,
            "legacy_created": created,
            "series_id": catalogue_series.id,
            "legacy_series_id": series.id,
            "tmdb_id": tmdb_id,
            "title": catalogue_series.title,
            "seasons_imported": imported_seasons,
            "episodes_imported": imported_episodes,
            "message": "TV series import completed successfully.",
        }
