from tempfile import TemporaryDirectory
from unittest.mock import Mock, patch

from django.test import SimpleTestCase, override_settings
from django.urls import resolve, reverse
from rest_framework.test import APITestCase

from categories.models import Category, Genre
from users.models import User
from .models import Movie
from .views import TMDBMovieImportView


class CatalogRouteTests(SimpleTestCase):
    def test_movie_collection_is_only_exposed_at_movies_route(self):
        match = resolve("/api/movies/")
        self.assertEqual(match.func.actions["get"], "list")
        self.assertEqual(match.func.actions["post"], "create")

    def test_tmdb_movie_import_route_is_exposed_at_legacy_api_path(self):
        match = resolve("/api/tmdb/import/movie/27205/")
        self.assertIs(match.func.cls, TMDBMovieImportView)


class MovieCreationTests(APITestCase):
    def test_admin_can_assign_movie_to_trending_anime(self):
        admin = User.objects.create_user(
            username="movie-admin",
            email="admin@example.com",
            password="test-password",
            role="admin",
        )
        self.client.force_authenticate(user=admin)

        response = self.client.post(
            reverse("movie-list"),
            {
                "title": "Spirited Away",
                "description": "A young girl enters a world of spirits.",
                "home_placement": "trending_anime",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data["home_placement"], "trending_anime")

    def test_admin_can_create_category_and_assign_it_to_movie(self):
        admin = User.objects.create_user(
            username="movie-admin",
            email="admin@example.com",
            password="test-password",
            role="admin",
        )
        self.client.force_authenticate(user=admin)

        category_response = self.client.post(
            "/api/categories/",
            {"name": "Nollywood"},
            format="json",
        )

        self.assertEqual(category_response.status_code, 201, category_response.data)

        movie_response = self.client.post(
            reverse("movie-list"),
            {
                "title": "The Lagos Story",
                "description": "A drama set in Lagos.",
                "categories": [category_response.data["id"]],
                "status": "published",
                "home_placement": "western_movie",
            },
            format="json",
        )

        self.assertEqual(movie_response.status_code, 201, movie_response.data)
        movie = Movie.objects.get(pk=movie_response.data["id"])
        self.assertEqual(movie.categories.get().name, "Nollywood")
        self.assertEqual(movie.home_placement, "western_movie")

    def test_admin_can_create_movie_at_movies_collection_url(self):
        admin = User.objects.create_user(
            username="movie-admin",
            email="admin@example.com",
            password="test-password",
            role="admin",
        )
        category = Category.objects.create(name="Drama")
        genre = Genre.objects.create(name="Action")
        self.client.force_authenticate(user=admin)

        payload = {
            "title": "The Last Kingdom",
            "description": "A historical action and drama film.",
            "release_date": "2025-05-15",
            "release_year": 2025,
            "duration": 120,
            "language": "English",
            "country": "United Kingdom",
            "trailer_url": "https://www.youtube.com/watch?v=NNBNX34mO34",
            "categories": [category.pk],
            "genres": [genre.pk],
            "is_featured": True,
            "status": "draft",
        }

        response = self.client.post(
            reverse("movie-list"),
            payload,
            format="json",
        )

        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(Movie.objects.count(), 1)
        movie = Movie.objects.get()
        self.assertEqual(movie.title, payload["title"])
        self.assertEqual(
            movie.home_placement,
            "trending_and_recommended",
        )
        self.assertEqual(movie.categories.get(), category)
        self.assertEqual(movie.genres.get(), genre)

    def test_admin_can_patch_movie_detail(self):
        admin = User.objects.create_user(
            username="movie-admin",
            email="admin@example.com",
            password="test-password",
            role="admin",
        )
        movie = Movie.objects.create(
            title="The Last Kingdom",
            description="A historical action and drama film.",
        )
        self.client.force_authenticate(user=admin)

        response = self.client.patch(
            reverse("movie-detail", kwargs={"pk": movie.pk}),
            {"description": "Updated description."},
            format="json",
        )

        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data["credits"], [])
        movie.refresh_from_db()
        self.assertEqual(movie.description, "Updated description.")

    @override_settings(TMDB_API_TOKEN="test-token")
    @patch("movies.views.requests.get")
    def test_admin_can_import_tmdb_movie_as_draft(self, mock_get):
        admin = User.objects.create_user(
            username="movie-admin",
            email="admin@example.com",
            password="test-password",
            role="admin",
            is_staff=True,
        )
        self.client.force_authenticate(user=admin)
        movie_response = Mock()
        movie_response.json.return_value = {
            "title": "Inception",
            "overview": "A skilled thief enters dreams.",
            "release_date": "2010-07-16",
            "vote_average": 8.4,
            "poster_path": "/inception.jpg",
            "genres": [{"id": 28, "name": "Action"}],
        }
        image_response = Mock(content=b"poster image")
        mock_get.side_effect = [movie_response, image_response]

        with TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                response = self.client.post(
                    reverse(
                        "tmdb-movie-import-legacy",
                        kwargs={"tmdb_id": 27205},
                    ),
                    format="json",
                )

        self.assertEqual(response.status_code, 201, response.data)
        movie = Movie.objects.get(title="Inception")
        self.assertEqual(movie.status, "draft")
        self.assertEqual(movie.poster.name, "posters/tmdb/27205_poster.jpg")
        self.assertEqual(movie.genres.get().name, "Action")


