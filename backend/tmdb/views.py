
from django.http import JsonResponse
from django.views.decorators.http import require_GET
from requests.exceptions import RequestException

from .services.trailer_service import TMDBTrailerService


@require_GET
def trailer_list(request, media_type, tmdb_id):

    """
    Fetch movie or TV series trailers.

    GET /api/tmdb/trailers/movie/123/
    GET /api/tmdb/trailers/tv/1396/
    """

    if media_type not in ["movie", "tv"]:
        return JsonResponse({
            "success": False,
            "error": "Media type must be movie or tv."
        }, status=400)

    try:
        trailers = TMDBTrailerService().get_trailers(
            media_type=media_type,
            tmdb_id=tmdb_id,
        )

        return JsonResponse({
            "success": True,
            "media_type": media_type,
            "tmdb_id": int(tmdb_id),
            "count": len(trailers),

            # Main response field.
            "trailers": trailers,

            # Compatibility with alternative frontend clients.
            "results": trailers,

        }, status=200)

    except ValueError as error:

        return JsonResponse({
            "success": False,
            "error": str(error),
            "trailers": [],
            "results": []
        }, status=400)

    except RequestException as error:

        return JsonResponse({
            "success": False,
            "error": str(error) or "Unable to retrieve trailers from TMDB.",
            "trailers": [],
            "results": []
        }, status=502)
