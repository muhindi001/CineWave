
import requests
from django.conf import settings
from django.core.files.base import ContentFile
from rest_framework.exceptions import ValidationError


class TMDBService:
    """
    Service for communicating with The Movie Database API.
    Supports movies and TV series.
    """

    BASE_URL = settings.TMDB_BASE_URL
    IMAGE_BASE_URL = settings.TMDB_IMAGE_BASE_URL

    def __init__(self):
        self.headers = {
            "Authorization": f"Bearer {settings.TMDB_API_TOKEN}",
            "accept": "application/json",
        }

        if not settings.TMDB_API_TOKEN:
            raise ValueError("TMDB API token is missing.")

    def request(self, endpoint, params=None):
        """
        Send authenticated GET request to TMDB.
        """

        url = f"{self.BASE_URL}/{endpoint.lstrip('/')}"

        try:
            response = requests.get(
                url,
                headers=self.headers,
                params=params,
                timeout=20,
            )

            response.raise_for_status()

            return response.json()

        except requests.exceptions.Timeout:
            raise Exception("TMDB request timed out.")

        except requests.exceptions.HTTPError as error:
            raise Exception(
                f"TMDB API error: {error}"
            )

        except requests.exceptions.RequestException as error:
            raise Exception(
                f"TMDB connection failed: {error}"
            )

    def get_poster_url(self, poster_path, size="w500"):
        """
        Generate movie poster URL.
        """

        if not poster_path:
            return None

        return f"{self.IMAGE_BASE_URL}{size}{poster_path}"

    def get_backdrop_url(self, backdrop_path, size="w1280"):
        """
        Generate backdrop image URL.
        """

        if not backdrop_path:
            return None

        return f"{self.IMAGE_BASE_URL}{size}{backdrop_path}"

    def search_movies(self, query, page=1):
        """
        Search movies on TMDB.
        """

        data = self.request(
            "search/movie",
            {
                "query": query,
                "page": page,
                "include_adult": False,
            },
        )

        results = []

        for movie in data.get("results", []):
            results.append({
                "tmdb_id": movie.get("id"),
                "title": movie.get("title"),
                "overview": movie.get("overview"),
                "release_date": movie.get("release_date"),
                "rating": movie.get("vote_average"),
                "poster_path": movie.get("poster_path"),
                "poster": self.get_poster_url(
                    movie.get("poster_path")
                ),
                "backdrop": self.get_backdrop_url(
                    movie.get("backdrop_path")
                ),
                "genre_ids": movie.get("genre_ids", []),
                "original_language": movie.get(
                    "original_language"
                ),
            })

        return {
            "page": data.get("page"),
            "total_pages": data.get("total_pages"),
            "total_results": data.get("total_results"),
            "results": results,
        }

    def search_series(self, query, page=1):
        """
        Search TV series on TMDB.
        """

        data = self.request(
            "search/tv",
            {
                "query": query,
                "page": page,
                "include_adult": False,
            },
        )

        results = []

        for series in data.get("results", []):
            results.append({
                "tmdb_id": series.get("id"),
                "title": series.get("name"),
                "overview": series.get("overview"),
                "release_date": series.get("first_air_date"),
                "rating": series.get("vote_average"),
                "poster_path": series.get("poster_path"),
                "poster": self.get_poster_url(
                    series.get("poster_path")
                ),
                "backdrop": self.get_backdrop_url(
                    series.get("backdrop_path")
                ),
                "genre_ids": series.get("genre_ids", []),
                "original_language": series.get(
                    "original_language"
                ),
            })

        return {
            "page": data.get("page"),
            "total_pages": data.get("total_pages"),
            "total_results": data.get("total_results"),
            "results": results,
        }

    def get_movie_details(self, movie_id):
        """
        Retrieve full movie details.
        """

        movie = self.request(
            f"movie/{movie_id}",
            {"append_to_response": "credits,videos"},
        )

        return {
            "tmdb_id": movie.get("id"),
            "title": movie.get("title"),
            "overview": movie.get("overview"),
            "release_date": movie.get("release_date"),
            "runtime": movie.get("runtime"),
            "rating": movie.get("vote_average"),
            "poster_path": movie.get("poster_path"),
            "poster": self.get_poster_url(
                movie.get("poster_path")
            ),
            "backdrop": self.get_backdrop_url(
                movie.get("backdrop_path")
            ),
            "genres": movie.get("genres", []),
            "credits": movie.get("credits", {}),
            "videos": movie.get("videos", {}),
            "original_language": movie.get(
                "original_language"
            ),
            "status": movie.get("status"),
            "tagline": movie.get("tagline"),
        }

    def get_series_details(self, series_id):
        """
        Retrieve full TV series details.
        """

        series = self.request(
            f"tv/{series_id}",
            {"append_to_response": "credits,videos"},
        )

        return {
            "tmdb_id": series.get("id"),
            "title": series.get("name"),
            "overview": series.get("overview"),
            "release_date": series.get("first_air_date"),
            "rating": series.get("vote_average"),
            "poster_path": series.get("poster_path"),
            "poster": self.get_poster_url(
                series.get("poster_path")
            ),
            "backdrop": self.get_backdrop_url(
                series.get("backdrop_path")
            ),
            "genres": series.get("genres", []),
            "credits": series.get("credits", {}),
            "videos": series.get("videos", {}),
            "seasons": series.get("seasons", []),
            "number_of_seasons": series.get(
                "number_of_seasons"
            ),
            "number_of_episodes": series.get(
                "number_of_episodes"
            ),
            "original_language": series.get(
                "original_language"
            ),
            "status": series.get("status"),
            "tagline": series.get("tagline"),
        }

    def get_poster_file(self, media_type, tmdb_id):
        if media_type == "movie":
            details = self.get_movie_details(tmdb_id)
        elif media_type == "tv":
            details = self.get_series_details(tmdb_id)
        else:
            raise ValueError("Media type must be movie or tv.")

        poster_url = details.get("poster")
        if not poster_url:
            return None

        response = requests.get(poster_url, timeout=20)
        response.raise_for_status()

        poster = ContentFile(response.content)
        poster.name = f"tmdb_{tmdb_id}_poster.jpg"
        return poster


def save_with_tmdb_poster(serializer, media_type):
    instance = serializer.instance
    tmdb_id = serializer.validated_data.get(
        "tmdb_id",
        getattr(instance, "tmdb_id", None),
    )
    id_changed = instance is not None and tmdb_id != instance.tmdb_id
    needs_poster = (
        tmdb_id
        and "poster" not in serializer.validated_data
        and (instance is None or not instance.poster or id_changed)
    )

    if not needs_poster:
        serializer.save()
        return

    try:
        poster = TMDBService().get_poster_file(media_type, tmdb_id)
    except Exception as error:
        raise ValidationError(
            {"poster": f"Unable to download the TMDB poster: {error}"}
        ) from error

    if poster:
        serializer.save(poster=poster)
    else:
        serializer.save()
