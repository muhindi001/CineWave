
import requests

from django.conf import settings


TMDB_BASE_URL = "https://api.themoviedb.org/3"
YOUTUBE_EMBED_URL = "https://www.youtube-nocookie.com/embed/"
YOUTUBE_THUMBNAIL_URL = "https://img.youtube.com/vi/"


class TMDBServiceError(Exception):
    """Raised when TMDB requests fail."""


class TMDBService:

    @staticmethod
    def get_authentication():
        """
        Supports TMDB API key or Read Access Token.
        """

        api_key = getattr(settings, "TMDB_API_KEY", None)
        access_token = getattr(
            settings,
            "TMDB_READ_ACCESS_TOKEN",
            None
        )

        headers = {
            "Accept": "application/json"
        }

        params = {}

        if access_token:
            headers["Authorization"] = (
                f"Bearer {access_token}"
            )

        elif api_key:
            params["api_key"] = api_key

        else:
            raise TMDBServiceError(
                "TMDB API credentials are not configured."
            )

        return headers, params

    @classmethod
    def get_trailers(cls, media_type, tmdb_id, language="en-US"):
        """
        Fetch trailers for a movie or TV series.

        media_type:
            movie = Movie
            tv = TV Series
        """

        if media_type not in ["movie", "tv"]:
            raise TMDBServiceError(
                "Invalid media type. Use movie or tv."
            )

        try:
            tmdb_id = int(tmdb_id)

            if tmdb_id <= 0:
                raise ValueError

        except (TypeError, ValueError):
            raise TMDBServiceError(
                "Invalid TMDB ID."
            )

        endpoint = (
            f"{TMDB_BASE_URL}/{media_type}/"
            f"{tmdb_id}/videos"
        )

        headers, params = cls.get_authentication()

        params["language"] = language

        try:
            response = requests.get(
                endpoint,
                headers=headers,
                params=params,
                timeout=15
            )

            response.raise_for_status()

            data = response.json()

        except requests.Timeout:
            raise TMDBServiceError(
                "TMDB request timed out."
            )

        except requests.RequestException:
            raise TMDBServiceError(
                "Unable to connect to TMDB."
            )

        except ValueError:
            raise TMDBServiceError(
                "TMDB returned an invalid response."
            )

        videos = data.get("results", [])

        trailers = []

        for video in videos:

            # We currently support YouTube embeds.
            if video.get("site") != "YouTube":
                continue

            video_key = video.get("key")

            if not video_key:
                continue

            trailers.append({
                "id": video.get("id"),
                "name": video.get("name", "Untitled Trailer"),
                "key": video_key,
                "site": video.get("site"),
                "type": video.get("type"),
                "official": video.get("official", False),
                "published_at": video.get("published_at"),

                "embed_url": (
                    f"{YOUTUBE_EMBED_URL}{video_key}"
                ),

                "thumbnail_url": (
                    f"{YOUTUBE_THUMBNAIL_URL}"
                    f"{video_key}/hqdefault.jpg"
                ),
            })

        # Official trailers first, followed by other trailers.
        trailers.sort(
            key=lambda trailer: (
                not trailer["official"],
                trailer["type"] != "Trailer",
                trailer["name"].lower()
            )
        )

        return trailers
