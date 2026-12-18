
import requests

from django.conf import settings


class TMDBTrailerService:

    BASE_URL = "https://api.themoviedb.org/3"

    def get_trailers(self, media_type, tmdb_id):

        if media_type not in ["movie", "tv"]:
            raise ValueError("Invalid media type")

        url = (
            f"{self.BASE_URL}/{media_type}/"
            f"{tmdb_id}/videos"
        )

        headers = {
            "Authorization": (
                f"Bearer {settings.TMDB_API_TOKEN}"
            ),
            "Accept": "application/json",
        }

        response = requests.get(
            url,
            headers=headers,
            params={"language": "en-US"},
            timeout=20,
        )

        response.raise_for_status()

        data = response.json()

        videos = data.get("results", [])

        trailers = [
            video for video in videos
            if (
                video.get("site") == "YouTube"
                and video.get("type") in ["Trailer", "Teaser"]
                and video.get("key")
            )
        ]

        trailers.sort(
            key=lambda video: (
                video.get("official", False),
                video.get("type") == "Trailer",
                video.get("published_at") or "",
            ),
            reverse=True,
        )

        return [
            {
                "id": video.get("id"),
                "name": video.get("name"),
                "key": video.get("key"),
                "site": video.get("site"),
                "type": video.get("type"),
                "official": video.get("official", False),
                "published_at": video.get("published_at"),
                "youtube_url": (
                    f"https://www.youtube.com/watch?v={video['key']}"
                ),
                "embed_url": (
                    "https://www.youtube-nocookie.com/embed/"
                    f"{video['key']}"
                ),
            }
            for video in trailers
        ]
