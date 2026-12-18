from rest_framework import viewsets
from categories.models import Genre
from .models import Movie, Person, MovieCredit
from .serializers import (
    MovieSerializer,
    PersonSerializer,
    MovieCreditSerializer,
)
from .permissions import (
    IsMovieAdminOrReadOnly,
    IsMovieAdmin,
    is_movie_admin,
)
from rest_framework import generics
from rest_framework.permissions import AllowAny
from .serializers import MovieDetailSerializer

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from movies.services.tmdb import TMDBService, save_with_tmdb_poster


import requests

from django.conf import settings
from django.core.files.base import ContentFile
from django.db import transaction
from django.utils.text import slugify

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser
from rest_framework import status

from .models import Movie



class MovieDetailView(generics.RetrieveAPIView):
    queryset = Movie.objects.filter(status="published")
    serializer_class = MovieDetailSerializer

    permission_classes = [AllowAny]

class MovieViewSet(viewsets.ModelViewSet):
    serializer_class = MovieSerializer
    permission_classes = [IsMovieAdminOrReadOnly]

    search_fields = [
        "title",
        "description",
        "language",
        "country",
    ]

    ordering_fields = [
        "title",
        "release_year",
        "rating",
        "created_at",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):
        queryset = Movie.objects.all()

        if not is_movie_admin(self.request.user):
            queryset = queryset.filter(status="published")

        return queryset.select_related().prefetch_related(
            "categories",
            "genres",
            "credits__person",
        )

    def perform_update(self, serializer):
        save_with_tmdb_poster(serializer, "movie")

    def perform_create(self, serializer):
        save_with_tmdb_poster(serializer, "movie")


class TMDBMovieLookupView(APIView):
    permission_classes = [IsMovieAdmin]

    def get(self, request, tmdb_id):
        try:
            movie = TMDBService().get_movie_details(tmdb_id)
        except Exception as error:
            return Response(
                {"success": False, "error": str(error)},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response({"success": True, "data": movie})


class PersonViewSet(viewsets.ModelViewSet):
    queryset = Person.objects.all().order_by("name")
    serializer_class = PersonSerializer
    permission_classes = [IsMovieAdminOrReadOnly]

    search_fields = [
        "name",
        "nationality",
    ]

    ordering_fields = [
        "name",
        "date_of_birth",
    ]


class MovieCreditViewSet(viewsets.ModelViewSet):
    serializer_class = MovieCreditSerializer
    permission_classes = [IsMovieAdminOrReadOnly]

    def get_queryset(self):
        queryset = MovieCredit.objects.select_related(
            "movie",
            "person",
        )

        movie_id = self.request.query_params.get("movie")

        if movie_id:
            queryset = queryset.filter(movie_id=movie_id)

        return queryset.order_by("id")
    
# movies/views.py

class TMDBMovieSearchTestView(APIView):
    
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        query = request.query_params.get("query")

        if not query:
            return Response(
                {"error": "Movie search query is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            tmdb = TMDBService()
            results = tmdb.search_movies(query)

            return Response({
                "success": True,
                "message": "Movie search successful.",
                "data": results
            })

        except Exception as error:
            return Response(
                {"success": False, "error": str(error)},
                status=status.HTTP_502_BAD_GATEWAY
            )


# class TMDBMovieDetailsTestView(APIView):

#     def get(self, request, movie_id):
#         try:
#             tmdb = TMDBService()
#             movie = tmdb.get_movie_details(movie_id)

#             return Response({
#                 "success": True,
#                 "message": "Movie details retrieved successfully.",
#                 "data": movie
#             })

#         except Exception as error:
#             return Response(
#                 {"success": False, "error": str(error)},
#                 status=status.HTTP_502_BAD_GATEWAY
#             )


class TMDBMovieImportView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, tmdb_id):
        token = getattr(settings, "TMDB_API_TOKEN", None)

        if not token:
            return Response(
                {"success": False, "error": "TMDB API token is missing"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        url = f"https://api.themoviedb.org/3/movie/{tmdb_id}"

        headers = {
            "Authorization": f"Bearer {token}",
            "accept": "application/json"
        }

        try:
            response = requests.get(
                url,
                headers=headers,
                params={"append_to_response": "credits"},
                timeout=20
            )
            response.raise_for_status()
            data = response.json()

        except requests.RequestException as exc:
            return Response(
                {"success": False, "error": str(exc)},
                status=status.HTTP_502_BAD_GATEWAY
            )

        title = data.get("title")

        if not title:
            return Response(
                {"success": False, "error": "Movie title not found"},
                status=status.HTTP_400_BAD_REQUEST
            )

        tmdb = TMDBService()
        image_urls = {
            "poster": tmdb.get_poster_url(data.get("poster_path")),
            "backdrop": tmdb.get_backdrop_url(
                data.get("backdrop_path"),
                size="original",
            ),
        }
        image_contents = {}

        for field_name, image_url in image_urls.items():
            if not image_url:
                continue

            try:
                image_response = requests.get(image_url, timeout=20)
                image_response.raise_for_status()
            except requests.RequestException as exc:
                return Response(
                    {"success": False, "error": str(exc)},
                    status=status.HTTP_502_BAD_GATEWAY
                )

            image_contents[field_name] = image_response.content

        try:
            with transaction.atomic():
                movie, created = Movie.objects.update_or_create(
                    tmdb_id=tmdb_id,
                    defaults={
                        "title": title,
                        "description": data.get("overview", ""),
                        "release_date": data.get("release_date") or None,
                        "rating": data.get("vote_average", 0),
                        "status": "draft",
                    }
                )

                if "genres" in data:
                    genres = [
                        Genre.objects.get_or_create(name=genre["name"])[0]
                        for genre in data.get("genres") or []
                        if genre.get("name")
                    ]
                    movie.genres.set(genres)

                for field_name, image_content in image_contents.items():
                    image_field = getattr(movie, field_name)
                    image_field.save(
                        f"tmdb/{tmdb_id}_{field_name}.jpg",
                        ContentFile(image_content),
                        save=False,
                    )

                if image_contents:
                    movie.save()

        except Exception as exc:
            return Response(
                {"success": False, "error": str(exc)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        return Response({
            "success": True,
            "message": (
                "Movie imported successfully"
                if created else "Movie updated successfully"
            ),
            "movie_id": movie.id,
            "tmdb_id": tmdb_id,
            "title": movie.title,
            "created": created
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


